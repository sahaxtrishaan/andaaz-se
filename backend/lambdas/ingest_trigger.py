"""S3 ingest Lambda: FFmpeg keyframe/audio extraction, Transcribe, and Strands synthesis."""

import json
import os
import subprocess
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, List
from urllib.parse import unquote_plus

import boto3

from agents.recipe_agent import synthesize_recipe

AWS_REGION = os.environ.get("AWS_REGION", "us-east-1")
RECIPES_TABLE = os.environ.get("RECIPES_TABLE", "AndaazSeRecipes")
CULINARY_VOCAB_NAME = os.environ.get("CULINARY_VOCAB_NAME", "")
FFMPEG_BIN = os.environ.get("FFMPEG_BIN", "ffmpeg")

LANGUAGE_OPTIONS = [
    "hi-IN",
    "bn-IN",
    "ta-IN",
    "te-IN",
    "mr-IN",
    "gu-IN",
    "kn-IN",
    "ml-IN",
    "pa-IN",
    "en-IN",
]

_s3 = boto3.client("s3", region_name=AWS_REGION)
_transcribe = boto3.client("transcribe", region_name=AWS_REGION)
_dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)


def extract_audio_and_keyframes(video_path: str, work_dir: Path, bucket: str, recipe_id: str) -> tuple[str, List[Dict[str, Any]]]:
    """Extract 16kHz mono WAV and scene-change keyframes (with 3s fallback) via FFmpeg."""
    audio_path = work_dir / f"{recipe_id}.wav"
    subprocess.run(
        [FFMPEG_BIN, "-y", "-i", video_path, "-vn", "-ac", "1", "-ar", "16000", str(audio_path)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    audio_key = f"audio/{recipe_id}.wav"
    _s3.upload_file(str(audio_path), bucket, audio_key)

    frames_dir = work_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    # Capture scene changes (>0.25) or at least 1 frame every 3 seconds.
    subprocess.run(
        [
            FFMPEG_BIN,
            "-y",
            "-i",
            video_path,
            "-vf",
            "select='gt(scene,0.25)+isnan(prev_selected_t)+gte(t-prev_selected_t,3)',showinfo",
            "-vsync",
            "vfr",
            str(frames_dir / "frame_%04d.jpg"),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    frame_manifest: List[Dict[str, Any]] = []
    for idx, frame_file in enumerate(sorted(frames_dir.glob("frame_*.jpg"))):
        approx_ms = idx * 3000
        frame_key = f"keyframes/{recipe_id}/frame_{approx_ms:07d}ms.jpg"
        _s3.upload_file(str(frame_file), bucket, frame_key)
        frame_manifest.append(
            {
                "timestamp_ms": approx_ms,
                "s3_uri": f"s3://{bucket}/{frame_key}",
            }
        )

    return f"s3://{bucket}/{audio_key}", frame_manifest


def run_transcribe_job(job_name: str, media_s3_uri: str) -> Dict[str, Any]:
    """Start a multi-language Amazon Transcribe job and wait for the transcript JSON."""
    params: Dict[str, Any] = {
        "TranscriptionJobName": job_name,
        "Media": {"MediaFileUri": media_s3_uri},
        "MediaFormat": "wav",
        "IdentifyMultipleLanguages": True,
        "LanguageOptions": LANGUAGE_OPTIONS,
    }
    if CULINARY_VOCAB_NAME:
        params["LanguageIdSettings"] = {
            lang: {"VocabularyName": CULINARY_VOCAB_NAME} for lang in LANGUAGE_OPTIONS
        }

    _transcribe.start_transcription_job(**params)

    while True:
        status = _transcribe.get_transcription_job(TranscriptionJobName=job_name)
        job = status["TranscriptionJob"]
        state = job["TranscriptionJobStatus"]
        if state == "COMPLETED":
            uri = job["Transcript"]["TranscriptFileUri"]
            with urllib.request.urlopen(uri) as resp:
                return json.loads(resp.read().decode("utf-8"))
        if state == "FAILED":
            raise RuntimeError(f"Transcribe job failed: {job.get('FailureReason')}")
        time.sleep(5)


def lambda_handler(event: Dict[str, Any], _context: Any) -> Dict[str, Any]:
    """Handle S3 ObjectCreated events for raw-videos/."""
    table = _dynamodb.Table(RECIPES_TABLE)
    processed: List[str] = []

    for record in event.get("Records", []):
        bucket = record["s3"]["bucket"]["name"]
        key = unquote_plus(record["s3"]["object"]["key"])
        parts = Path(key).parts
        # Expected key format: raw-videos/<user_id>/<recipe_id>.mp4
        user_id = parts[1] if len(parts) >= 3 else "demo-user"
        recipe_id = Path(key).stem

        work_dir = Path("/tmp") / recipe_id
        work_dir.mkdir(parents=True, exist_ok=True)
        local_video = str(work_dir / Path(key).name)
        _s3.download_file(bucket, key, local_video)

        audio_s3_uri, frame_manifest = extract_audio_and_keyframes(
            local_video, work_dir, bucket, recipe_id
        )
        transcript_json = run_transcribe_job(f"andaaz-{recipe_id}-{int(time.time())}", audio_s3_uri)

        lang_codes = [
            item["LanguageCode"]
            for item in transcript_json.get("results", {}).get("language_identification", [])
        ] or ["hi-IN"]

        manifest = synthesize_recipe(
            recipe_id=recipe_id,
            user_id=user_id,
            source_video_s3_uri=f"s3://{bucket}/{key}",
            transcript_json=transcript_json,
            frame_manifest=frame_manifest,
            detected_languages=lang_codes,
        )

        manifest_key = f"manifests/{recipe_id}.json"
        _s3.put_object(
            Bucket=bucket,
            Key=manifest_key,
            Body=manifest.model_dump_json(indent=2).encode("utf-8"),
            ContentType="application/json",
        )

        table.put_item(
            Item={
                "PK": f"USER#{user_id}",
                "SK": f"RECIPE#{recipe_id}",
                "recipe_id": recipe_id,
                "title": manifest.title.model_dump(),
                "detected_languages": manifest.detected_languages,
                "manifest_s3_uri": f"s3://{bucket}/{manifest_key}",
                "base_servings": manifest.base_servings,
            }
        )
        processed.append(recipe_id)

    return {"statusCode": 200, "body": json.dumps({"processed_recipes": processed})}
