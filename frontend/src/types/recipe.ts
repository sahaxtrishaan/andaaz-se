export type ScriptLanguage = "english" | "roman" | "hi" | "bn" | "ta" | "te";

export interface InferredIngredient {
  name: string;
  regional_name?: string;
  spoken_cue: string;
  estimated_grams: number;
  estimated_household_unit: string;
}

export interface VisualCheckpoint {
  description: string;
  color_cue?: string;
  texture_cue?: string;
  aroma_cue?: string;
}

export interface LocalizedText {
  english: string;
  roman_transliteration: string;
  native_scripts: Partial<Record<"hi" | "bn" | "ta" | "te", string>>;
}

export interface RecipeStep {
  step_number: number;
  timestamp_start_ms: number;
  timestamp_end_ms: number;
  reference_frame_url: string;
  reference_frame_s3_uri: string;
  vernacular_quote: string;
  instruction: LocalizedText;
  inferred_ingredients: InferredIngredient[];
  visual_checkpoint: VisualCheckpoint;
  technique_warning?: string;
}

export interface MacroBreakdown {
  base_servings: number;
  total_calories_kcal: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  per_serving_calories_kcal: number;
  per_serving_protein_g: number;
  per_serving_carbs_g: number;
  per_serving_fat_g: number;
}

export interface RecipeManifest {
  recipe_id: string;
  user_id: string;
  title: LocalizedText;
  detected_languages: string[];
  region_or_cuisine: string;
  base_servings: number;
  source_video_s3_uri: string;
  steps: RecipeStep[];
  macros: MacroBreakdown;
}

export type SousChefVerdict =
  | "READY"
  | "NEEDS_MORE_TIME"
  | "HEAT_TOO_HIGH"
  | "UNCLEAR_FRAME";

export interface SousChefResponse {
  verdict: SousChefVerdict;
  feedback_text: string;
  localized_feedback?: string;
  audio_base64?: string;
}
