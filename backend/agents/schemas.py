"""Pydantic schemas for Andaaz Se structured recipes and Sous-Chef responses."""

from enum import Enum
from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class InferredIngredient(BaseModel):
    """Ingredient with vernacular cue reconciled to standardized units."""

    name: str = Field(..., description="Standardized ingredient name (e.g., 'Ghee', 'Panch Phoron').")
    regional_name: Optional[str] = Field(
        None, description="Original regional term spoken in the video."
    )
    spoken_cue: str = Field(
        ..., description="Exact vernacular estimate spoken (e.g., 'thoda sa', 'ek mutthi')."
    )
    estimated_grams: float = Field(..., ge=0.0, description="Estimated weight in grams.")
    estimated_household_unit: str = Field(
        ..., description="Household measure (e.g., '1.5 tbsp', '1/2 katori', '1 tsp')."
    )


class VisualCheckpoint(BaseModel):
    """Sensory and visual doneness criteria for a cooking step."""

    description: str = Field(
        ..., description="What the pan/dish must look like before moving to the next step."
    )
    color_cue: Optional[str] = Field(None, description="Target color shift.")
    texture_cue: Optional[str] = Field(None, description="Target consistency or oil-separation cue.")
    aroma_cue: Optional[str] = Field(None, description="Expected aroma cue if mentioned.")


class LocalizedText(BaseModel):
    """Parallel text representations for pan-India accessibility."""

    english: str
    roman_transliteration: str
    native_scripts: Dict[str, str] = Field(
        default_factory=dict,
        description="Map of language code (e.g., 'hi', 'bn', 'ta', 'te') to native script text.",
    )


class RecipeStep(BaseModel):
    """A single multimodal, timestamped step in a synthesized recipe."""

    step_number: int = Field(..., ge=1)
    timestamp_start_ms: int = Field(..., ge=0)
    timestamp_end_ms: int = Field(..., ge=0)
    reference_frame_s3_uri: str = Field(
        ..., description="S3 URI of the best keyframe representing this step's target state."
    )
    vernacular_quote: str = Field(..., description="Original spoken transcript segment.")
    instruction: LocalizedText
    inferred_ingredients: List[InferredIngredient] = Field(default_factory=list)
    visual_checkpoint: VisualCheckpoint
    technique_warning: Optional[str] = Field(
        None, description="Safety or technique tip (e.g., 'Keep flame low so hing does not burn')."
    )


class MacroBreakdown(BaseModel):
    """Per-serving and total nutritional estimates."""

    base_servings: int = Field(..., ge=1)
    total_calories_kcal: float = Field(..., ge=0.0)
    total_protein_g: float = Field(..., ge=0.0)
    total_carbs_g: float = Field(..., ge=0.0)
    total_fat_g: float = Field(..., ge=0.0)
    per_serving_calories_kcal: float = Field(..., ge=0.0)
    per_serving_protein_g: float = Field(..., ge=0.0)
    per_serving_carbs_g: float = Field(..., ge=0.0)
    per_serving_fat_g: float = Field(..., ge=0.0)


class RecipeManifest(BaseModel):
    """Complete structured recipe manifest persisted to S3 and DynamoDB."""

    recipe_id: str
    user_id: str
    title: LocalizedText
    detected_languages: List[str] = Field(default_factory=list)
    region_or_cuisine: Optional[str] = None
    base_servings: int = Field(default=4, ge=1)
    source_video_s3_uri: str
    steps: List[RecipeStep]
    macros: MacroBreakdown


class SousChefVerdict(str, Enum):
    """Real-time pan verification verdict."""

    READY = "READY"
    NEEDS_MORE_TIME = "NEEDS_MORE_TIME"
    HEAT_TOO_HIGH = "HEAT_TOO_HIGH"
    UNCLEAR_FRAME = "UNCLEAR_FRAME"


class SousChefResponse(BaseModel):
    """Response returned by the live Sous-Chef endpoint."""

    verdict: SousChefVerdict
    feedback_text: str
    localized_feedback: Optional[str] = None
    audio_s3_uri: Optional[str] = None
    audio_base64: Optional[str] = None
