"""Real-time Sous-Chef API Lambda: Bedrock Nova Lite pan comparison + Amazon Polly TTS."""

import base64
import json
import os
from typing import Any, Dict

import boto3

from agents.schemas import SousChefResponse, SousChefVerdict
from agents.tools import _extract_json_block, fetch_s3_bytes

AWS_REGION = os.environ.get("AWS_REGION", "us-east-1")
NOVA_LITE_MODEL_ID = os.environ.get("NOVA_LITE_MODEL_ID", "amazon.nova-lite-v1:0")

_bedrock = boto3.client("bedrock-runtime", region_name=AWS_REGION)
_polly = boto3.client("polly", region_name=AWS_REGION)
_translate = boto3.client("translate", region_name=AWS_REGION)


def _synthesize_speech_base64(text: str, language_code: str) -> str:
    """Render spoken Sous-Chef feedback using Amazon Polly neural voice."""
    polly_lang = "hi-IN" if language_code.startswith("hi") else "en-IN"
    resp = _polly.synthesize_speech(
        Text=text,
        OutputFormat="mp3",
        VoiceId="Kajal",
        Engine="neural",
        LanguageCode=polly_lang,
    )
    audio_bytes = resp["AudioStream"].read()
    return base64.b64encode(audio_bytes).decode("utf-8")


def lambda_handler(event: Dict[str, Any], _context: Any) -> Dict[str, Any]:
    """Handle POST /api/sous-chef/check requests from API Gateway."""
    body = json.loads(event.get("body") or "{}")
    live_frame_b64 = body["live_frame_base64"]
    reference_frame_s3_uri = body["reference_frame_s3_uri"]
    visual_checkpoint = body.get("visual_checkpoint", "")
    user_query = body.get("user_query", "Is this step ready?")
    language_code = body.get("language_code", "hi-IN")

    live_bytes = base64.b64decode(live_frame_b64)
    ref_bytes = fetch_s3_bytes(reference_frame_s3_uri)

    prompt = (
        "Compare Image 1 (User's live pan) against Image 2 (Dadi's reference frame).\n"
        f"Target visual checkpoint: {visual_checkpoint}\n"
        f"User question: {user_query}\n\n"
        "Respond ONLY in valid JSON with:\n"
        "- verdict: one of ['READY', 'NEEDS_MORE_TIME', 'HEAT_TOO_HIGH', 'UNCLEAR_FRAME']\n"
        "- feedback_text: concise 1-2 sentence actionable cooking advice in English."
    )

    bedrock_resp = _bedrock.converse(
        modelId=NOVA_LITE_MODEL_ID,
        messages=[
            {
                "role": "user",
                "content": [
                    {"image": {"format": "jpeg", "source": {"bytes": live_bytes}}},
                    {"image": {"format": "jpeg", "source": {"bytes": ref_bytes}}},
                    {"text": prompt},
                ],
            }
        ],
        inferenceConfig={"temperature": 0.2, "maxTokens": 300},
    )

    raw_text = bedrock_resp["output"]["message"]["content"][0]["text"]
    parsed = _extract_json_block(raw_text)

    verdict = SousChefVerdict(parsed.get("verdict", "NEEDS_MORE_TIME"))
    feedback_en = parsed.get("feedback_text", "Keep stirring on medium heat.")

    target_lang = language_code.split("-")[0].lower()
    localized_feedback = feedback_en
    if target_lang != "en":
        localized_feedback = _translate.translate_text(
            Text=feedback_en,
            SourceLanguageCode="en",
            TargetLanguageCode=target_lang,
        )["TranslatedText"]

    audio_b64 = _synthesize_speech_base64(localized_feedback, language_code)

    result = SousChefResponse(
        verdict=verdict,
        feedback_text=feedback_en,
        localized_feedback=localized_feedback,
        audio_base64=audio_b64,
    )

    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
        "body": result.model_dump_json(),
    }
