"""Strands Agent tools for multimodal audio-visual recipe synthesis."""

import json
import os
from typing import Any, Dict, List, Tuple
from urllib.parse import urlparse

import boto3
from strands import tool

BEDROCK_REGION = os.environ.get("AWS_REGION", "us-east-1")
NOVA_PRO_MODEL_ID = os.environ.get("NOVA_PRO_MODEL_ID", "amazon.nova-pro-v1:0")

_s3_client = boto3.client("s3")
_bedrock_client = boto3.client("bedrock-runtime", region_name=BEDROCK_REGION)
_translate_client = boto3.client("translate", region_name=BEDROCK_REGION)

# Simplified IFCT-inspired nutrition lookup per 100g (kcal, protein_g, carbs_g, fat_g).
IFCT_NUTRITION_PER_100G: Dict[str, Tuple[float, float, float, float]] = {
    "ghee": (900.0, 0.0, 0.0, 100.0),
    "mustard oil": (884.0, 0.0, 0.0, 100.0),
    "oil": (884.0, 0.0, 0.0, 100.0),
    "butter": (717.0, 0.9, 0.1, 81.0),
    "onion": (40.0, 1.1, 9.3, 0.1),
    "tomato": (18.0, 0.9, 3.9, 0.2),
    "potato": (77.0, 2.0, 17.0, 0.1),
    "carrot": (41.0, 0.9, 9.6, 0.2),
    "ginger": (80.0, 1.8, 18.0, 0.8),
    "garlic": (149.0, 6.4, 33.0, 0.5),
    "paneer": (265.0, 18.3, 1.2, 20.8),
    "milk": (62.0, 3.2, 4.8, 3.5),
    "khoya": (421.0, 14.6, 25.0, 29.0),
    "sugar": (387.0, 0.0, 100.0, 0.0),
    "jaggery": (383.0, 0.4, 98.0, 0.1),
    "rice": (356.0, 7.1, 78.0, 0.7),
    "toor dal": (343.0, 22.3, 62.8, 1.5),
    "moong dal": (347.0, 24.5, 59.9, 1.2),
    "besan": (387.0, 22.4, 57.8, 6.7),
    "poppy seeds": (525.0, 18.0, 28.0, 42.0),
    "mustard seeds": (508.0, 26.1, 28.1, 36.2),
    "turmeric": (312.0, 9.7, 67.1, 3.3),
    "cumin": (375.0, 17.8, 44.2, 22.3),
    "salt": (0.0, 0.0, 0.0, 0.0),
}

DEFAULT_SPICE_MACROS = (300.0, 10.0, 50.0, 10.0)


def parse_s3_uri(s3_uri: str) -> Tuple[str, str]:
    """Split an s3://bucket/key URI into (bucket, key)."""
    parsed = urlparse(s3_uri)
    if parsed.scheme != "s3" or not parsed.netloc:
        raise ValueError(f"Invalid S3 URI: {s3_uri}")
    return parsed.netloc, parsed.path.lstrip("/")


def fetch_s3_bytes(s3_uri: str) -> bytes:
    """Download raw bytes from an S3 URI."""
    bucket, key = parse_s3_uri(s3_uri)
    resp = _s3_client.get_object(Bucket=bucket, Key=key)
    return resp["Body"].read()


@tool
def align_audio_and_frames(
    transcript_json: Dict[str, Any],
    frame_manifest: List[Dict[str, Any]],
    window_seconds: float = 20.0,
) -> List[Dict[str, Any]]:
    """Group word-level Transcribe timestamps into action windows and attach keyframes.

    Args:
        transcript_json: Parsed Amazon Transcribe output JSON.
        frame_manifest: List of dicts with {"timestamp_ms": int, "s3_uri": str}.
        window_seconds: Target duration of each semantic cooking window.

    Returns:
        List of aligned windows containing text, language_code, start/end ms, and frame URIs.
    """
    items = transcript_json.get("results", {}).get("items", [])
    if not items:
        return []

    window_ms = int(window_seconds * 1000)
    sorted_frames = sorted(frame_manifest, key=lambda f: f["timestamp_ms"])
    windows: List[Dict[str, Any]] = []

    current_words: List[str] = []
    win_start_ms: int | None = None
    win_end_ms: int = 0

    for item in items:
        content = item.get("alternatives", [{}])[0].get("content", "")
        if not content:
            continue

        if item.get("type") == "punctuation":
            if current_words:
                current_words[-1] = f"{current_words[-1]}{content}"
            continue

        start_ms = int(float(item.get("start_time", 0.0)) * 1000)
        end_ms = int(float(item.get("end_time", 0.0)) * 1000)

        if win_start_ms is None:
            win_start_ms = start_ms

        if start_ms - win_start_ms >= window_ms and current_words:
            windows.append(
                _build_window(current_words, win_start_ms, win_end_ms, sorted_frames)
            )
            current_words = []
            win_start_ms = start_ms

        current_words.append(content)
        win_end_ms = max(win_end_ms, end_ms)

    if current_words and win_start_ms is not None:
        windows.append(
            _build_window(current_words, win_start_ms, win_end_ms, sorted_frames)
        )

    return windows


def _build_window(
    words: List[str],
    start_ms: int,
    end_ms: int,
    sorted_frames: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Attach up to 5 evenly spaced keyframes inside [start_ms, end_ms]."""
    matching = [
        f["s3_uri"] for f in sorted_frames if start_ms <= f["timestamp_ms"] <= end_ms
    ]
    if not matching and sorted_frames:
        # Fallback to nearest frame if no frame fell strictly inside the window.
        nearest = min(
            sorted_frames,
            key=lambda f: abs(f["timestamp_ms"] - (start_ms + end_ms) // 2),
        )
        matching = [nearest["s3_uri"]]

    if len(matching) > 5:
        step = max(1, len(matching) // 5)
        matching = matching[::step][:5]

    return {
        "timestamp_start_ms": start_ms,
        "timestamp_end_ms": end_ms,
        "window_text": " ".join(words),
        "frame_s3_uris": matching,
    }


@tool
def resolve_andaaz_step(
    window_text: str,
    language_code: str,
    frame_s3_uris: List[str],
    step_number: int,
    timestamp_start_ms: int,
    timestamp_end_ms: int,
) -> Dict[str, Any]:
    """Reconcile vernacular cues with keyframes using Amazon Bedrock Nova Pro.

    Args:
        window_text: Spoken vernacular transcript slice for this step.
        language_code: Primary detected language code (e.g., 'hi-IN', 'bn-IN').
        frame_s3_uris: S3 URIs of keyframes for this time window.
        step_number: Sequential step index.
        timestamp_start_ms: Window start time in milliseconds.
        timestamp_end_ms: Window end time in milliseconds.

    Returns:
        Structured dictionary matching RecipeStep fields.
    """
    content_blocks: List[Dict[str, Any]] = []
    for uri in frame_s3_uris[:5]:
        image_bytes = fetch_s3_bytes(uri)
        content_blocks.append(
            {
                "image": {
                    "format": "jpeg",
                    "source": {"bytes": image_bytes},
                }
            }
        )

    prompt = (
        f"You are an expert Indian culinary AI analyzing cooking step #{step_number}.\n"
        f"Detected language: {language_code}\n"
        f"Spoken transcript: \"{window_text}\"\n\n"
        "Inspect the attached video keyframes alongside the spoken transcript. "
        "Quantify vague vernacular estimates (e.g. 'thoda sa', 'ek mutthi', 'konjam', 'chitikedu') "
        "into exact grams and household units based on visible ladle/spoon/hand portions. "
        "Preserve regional culinary terms (tadka, phoron, thalippu, kasuri methi, etc.).\n\n"
        "Return ONLY valid JSON with keys:\n"
        "- english_instruction (string)\n"
        "- roman_transliteration (string)\n"
        "- inferred_ingredients (list of {name, regional_name, spoken_cue, estimated_grams, estimated_household_unit})\n"
        "- visual_checkpoint ({description, color_cue, texture_cue, aroma_cue})\n"
        "- technique_warning (string or null)\n"
        "- best_frame_index (integer 0-based index into the attached frames)"
    )
    content_blocks.append({"text": prompt})

    response = _bedrock_client.converse(
        modelId=NOVA_PRO_MODEL_ID,
        messages=[{"role": "user", "content": content_blocks}],
        inferenceConfig={"temperature": 0.2, "maxTokens": 1200},
    )

    raw_text = response["output"]["message"]["content"][0]["text"]
    parsed = _extract_json_block(raw_text)

    best_idx = min(
        max(0, int(parsed.get("best_frame_index", len(frame_s3_uris) - 1))),
        max(0, len(frame_s3_uris) - 1),
    )
    ref_frame = frame_s3_uris[best_idx] if frame_s3_uris else ""

    return {
        "step_number": step_number,
        "timestamp_start_ms": timestamp_start_ms,
        "timestamp_end_ms": timestamp_end_ms,
        "reference_frame_s3_uri": ref_frame,
        "vernacular_quote": window_text,
        "instruction": {
            "english": parsed.get("english_instruction", window_text),
            "roman_transliteration": parsed.get("roman_transliteration", window_text),
            "native_scripts": {},
        },
        "inferred_ingredients": parsed.get("inferred_ingredients", []),
        "visual_checkpoint": parsed.get(
            "visual_checkpoint",
            {"description": "Match the visual state in the reference frame."},
        ),
        "technique_warning": parsed.get("technique_warning"),
    }


def _extract_json_block(text: str) -> Dict[str, Any]:
    """Parse JSON from model output, stripping markdown fences if present."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        cleaned = "\n".join(
            line for line in lines if not line.strip().startswith("```")
        ).strip()
    return json.loads(cleaned)


@tool
def localize_recipe_schema(
    english_text: str,
    target_languages: List[str],
) -> Dict[str, str]:
    """Translate an English recipe instruction into native Indian scripts via Amazon Translate.

    Args:
        english_text: Clear English cooking instruction.
        target_languages: List of ISO codes (e.g., ['hi', 'bn', 'ta', 'te', 'mr']).

    Returns:
        Dictionary mapping each language code to its translated native-script text.
    """
    translations: Dict[str, str] = {}
    for lang in target_languages:
        code = lang.split("-")[0].lower()
        if code == "en":
            translations["en"] = english_text
            continue
        resp = _translate_client.translate_text(
            Text=english_text,
            SourceLanguageCode="en",
            TargetLanguageCode=code,
        )
        translations[code] = resp["TranslatedText"]
    return translations


@tool
def compute_macros_and_scaling(
    ingredients_list: List[Dict[str, Any]],
    base_servings: int = 4,
) -> Dict[str, Any]:
    """Compute total and per-serving macros using IFCT-inspired composition values.

    Args:
        ingredients_list: List of ingredient dicts containing 'name' and 'estimated_grams'.
        base_servings: Number of servings the recipe yields.

    Returns:
        MacroBreakdown-compatible dictionary.
    """
    total_kcal = 0.0
    total_protein = 0.0
    total_carbs = 0.0
    total_fat = 0.0

    for ing in ingredients_list:
        grams = float(ing.get("estimated_grams", 0.0))
        if grams <= 0:
            continue
        name_lower = str(ing.get("name", "")).lower()
        profile = next(
            (vals for key, vals in IFCT_NUTRITION_PER_100G.items() if key in name_lower),
            DEFAULT_SPICE_MACROS,
        )
        factor = grams / 100.0
        total_kcal += profile[0] * factor
        total_protein += profile[1] * factor
        total_carbs += profile[2] * factor
        total_fat += profile[3] * factor

    servings = max(1, int(base_servings))
    return {
        "base_servings": servings,
        "total_calories_kcal": round(total_kcal, 1),
        "total_protein_g": round(total_protein, 1),
        "total_carbs_g": round(total_carbs, 1),
        "total_fat_g": round(total_fat, 1),
        "per_serving_calories_kcal": round(total_kcal / servings, 1),
        "per_serving_protein_g": round(total_protein / servings, 1),
        "per_serving_carbs_g": round(total_carbs / servings, 1),
        "per_serving_fat_g": round(total_fat / servings, 1),
    }
