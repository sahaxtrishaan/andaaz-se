"""AWS Strands Agent orchestrating the Andaaz Se multimodal recipe pipeline."""

import json
import os
from typing import Any, Dict, List

from strands import Agent
from strands.models import BedrockModel

from .schemas import RecipeManifest
from .tools import (
    align_audio_and_frames,
    compute_macros_and_scaling,
    localize_recipe_schema,
    resolve_andaaz_step,
)

AGENT_MODEL_ID = os.environ.get("STRANDS_AGENT_MODEL_ID", "amazon.nova-pro-v1:0")
DEFAULT_TARGET_LANGUAGES = ["hi", "bn", "ta", "te"]

SYSTEM_PROMPT = """You are the Andaaz Se Culinary Heritage Agent.
Your job is to transform unscripted Indian family cooking videos into structured,
multilingual, beginner-friendly recipes without losing cultural nuance.

Follow this exact workflow:
1. Call `align_audio_and_frames` to segment the transcript into action windows with keyframes.
2. For each window, call `resolve_andaaz_step` to quantify vague cues ('thoda sa', 'ek mutthi',
   'konjam', 'chitikedu') using the video frames and extract visual doneness checkpoints.
3. For each step's English instruction (and the recipe title), call `localize_recipe_schema`
   for the requested target Indian languages.
4. Aggregate all inferred ingredients across steps and call `compute_macros_and_scaling`.
5. Output ONLY valid JSON conforming strictly to the RecipeManifest schema.
"""


def build_recipe_agent() -> Agent:
    """Instantiate the Strands Agent with BedrockModel and all 4 culinary tools."""
    model = BedrockModel(
        model_id=AGENT_MODEL_ID,
        region_name=os.environ.get("AWS_REGION", "us-east-1"),
        temperature=0.1,
    )
    return Agent(
        model=model,
        system_prompt=SYSTEM_PROMPT,
        tools=[
            align_audio_and_frames,
            resolve_andaaz_step,
            localize_recipe_schema,
            compute_macros_and_scaling,
        ],
    )


def synthesize_recipe(
    recipe_id: str,
    user_id: str,
    source_video_s3_uri: str,
    transcript_json: Dict[str, Any],
    frame_manifest: List[Dict[str, Any]],
    detected_languages: List[str],
    target_languages: List[str] | None = None,
    base_servings: int = 4,
) -> RecipeManifest:
    """Run the Strands Agent pipeline and validate output against RecipeManifest."""
    targets = target_languages or DEFAULT_TARGET_LANGUAGES
    primary_lang = detected_languages[0] if detected_languages else "hi-IN"

    agent = build_recipe_agent()
    user_prompt = (
        f"Synthesize a complete RecipeManifest JSON for:\n"
        f"- recipe_id: {recipe_id}\n"
        f"- user_id: {user_id}\n"
        f"- source_video_s3_uri: {source_video_s3_uri}\n"
        f"- primary_language: {primary_lang}\n"
        f"- detected_languages: {json.dumps(detected_languages)}\n"
        f"- target_languages: {json.dumps(targets)}\n"
        f"- base_servings: {base_servings}\n\n"
        f"transcript_json:\n{json.dumps(transcript_json)}\n\n"
        f"frame_manifest:\n{json.dumps(frame_manifest)}\n"
    )

    result = agent(user_prompt)
    raw_output = str(result).strip()
    if raw_output.startswith("```"):
        lines = raw_output.splitlines()
        raw_output = "\n".join(
            line for line in lines if not line.strip().startswith("```")
        ).strip()

    return RecipeManifest.model_validate_json(raw_output)
