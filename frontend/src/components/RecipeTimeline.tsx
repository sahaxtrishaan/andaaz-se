"use client";

import { AlertTriangle, Clock, Eye, Languages, Sparkles } from "lucide-react";
import { RecipeManifest, RecipeStep, ScriptLanguage } from "@/types/recipe";

interface RecipeTimelineProps {
  recipe: RecipeManifest;
  scriptLang: ScriptLanguage;
  onChangeScriptLang: (lang: ScriptLanguage) => void;
  servingScale: number;
  activeStepNumber: number;
  onSelectStep: (stepNumber: number) => void;
  onOpenSousChef: (step: RecipeStep) => void;
}

const SCRIPT_TABS: { id: ScriptLanguage; label: string }[] = [
  { id: "english", label: "English" },
  { id: "roman", label: "Romanized" },
  { id: "hi", label: "हिन्दी" },
  { id: "bn", label: "বাংলা" },
  { id: "ta", label: "தமிழ்" },
  { id: "te", label: "తెలుగు" },
];

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getLocalizedTitle(recipe: RecipeManifest, lang: ScriptLanguage): string {
  if (lang === "english") return recipe.title.english;
  if (lang === "roman") return recipe.title.roman_transliteration;
  return recipe.title.native_scripts[lang] || recipe.title.english;
}

function getLocalizedStepText(step: RecipeStep, lang: ScriptLanguage): string {
  if (lang === "english") return step.instruction.english;
  if (lang === "roman") return step.instruction.roman_transliteration;
  return step.instruction.native_scripts[lang] || step.instruction.english;
}

export function RecipeTimeline({
  recipe,
  scriptLang,
  onChangeScriptLang,
  servingScale,
  activeStepNumber,
  onSelectStep,
  onOpenSousChef,
}: RecipeTimelineProps) {
  return (
    <div className="space-y-6">
      {/* Header & Script Toggle */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E2E2D0] bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#F0D7FF] px-3 py-1 text-xs font-semibold text-[#1A1A1A]">
              {recipe.region_or_cuisine}
            </span>
            <span className="text-xs text-[#52524E]">
              Detected: {recipe.detected_languages.join(" · ")}
            </span>
          </div>
          <h2 className="font-serif-editorial mt-2 text-3xl font-medium text-[#1A1A1A]">
            {getLocalizedTitle(recipe, scriptLang)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E2E2D0] bg-[#F6F6DF] p-1.5">
          <Languages className="ml-2 mr-1 h-4 w-4 text-[#034F46]" />
          {SCRIPT_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onChangeScriptLang(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                scriptLang === tab.id
                  ? "bg-[#034F46] text-[#FFFFEB] shadow-sm"
                  : "text-[#52524E] hover:text-[#1A1A1A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Step Cards */}
      <div className="space-y-5">
        {recipe.steps.map((step) => {
          const isSelected = step.step_number === activeStepNumber;
          return (
            <div
              key={step.step_number}
              onClick={() => onSelectStep(step.step_number)}
              className={`cursor-pointer rounded-3xl border bg-white p-6 transition-all ${
                isSelected
                  ? "border-[#034F46] ring-1 ring-[#034F46]/20 shadow-md"
                  : "border-[#E2E2D0] hover:border-[#034F46]/40"
              }`}
            >
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Reference Keyframe */}
                <div className="lg:col-span-4">
                  <div className="overflow-hidden rounded-2xl border border-[#E2E2D0] bg-[#F6F6DF]">
                    <img
                      src={step.reference_frame_url}
                      alt={`Step ${step.step_number} reference frame`}
                      className="h-48 w-full object-cover"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#52524E]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#034F46]">
                      <Clock className="h-3.5 w-3.5" />
                      {formatMs(step.timestamp_start_ms)} – {formatMs(step.timestamp_end_ms)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSousChef(step);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#034F46] px-3 py-1 text-xs font-medium text-[#FFFFEB] hover:bg-[#023B34]"
                    >
                      <Sparkles className="h-3 w-3 text-[#F0D7FF]" />
                      Check My Pan
                    </button>
                  </div>
                </div>

                {/* Step Content */}
                <div className="space-y-4 lg:col-span-8">
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-full bg-[#034F46]/10 px-3 py-1 text-xs font-semibold text-[#034F46]">
                      Step {step.step_number}
                    </span>
                  </div>

                  <p className="text-lg font-medium leading-relaxed text-[#1A1A1A]">
                    {getLocalizedStepText(step, scriptLang)}
                  </p>

                  {/* Vernacular Quote */}
                  <div className="rounded-2xl border border-[#E2E2D0] bg-[#FFFFEB] px-4 py-3 text-sm italic text-[#52524E]">
                    “{step.vernacular_quote}”
                  </div>

                  {/* Quantified Andaaz Ingredients */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#52524E]">
                      Andaaz Resolved Quantities ({Math.round(recipe.base_servings * servingScale)} servings)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {step.inferred_ingredients.map((ing, idx) => {
                        const scaledGrams = Math.round(ing.estimated_grams * servingScale);
                        return (
                          <div
                            key={idx}
                            className="rounded-xl border border-[#E2E2D0] bg-[#F6F6DF]/70 px-3 py-2 text-xs"
                          >
                            <span className="font-semibold text-[#1A1A1A]">{ing.name}:</span>{" "}
                            <span className="font-bold text-[#034F46]">{scaledGrams}g</span>{" "}
                            <span className="text-[#52524E]">({ing.estimated_household_unit})</span>
                            <div className="mt-0.5 text-[11px] text-[#52524E]">
                              Spoken cue: <span className="italic">“{ing.spoken_cue}”</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual Checkpoint */}
                  <div className="rounded-2xl border border-[#034F46]/20 bg-[#034F46]/[0.04] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#034F46]">
                      <Eye className="h-4 w-4" />
                      <span>Visual Doneness Checkpoint</span>
                    </div>
                    <p className="mt-1 text-sm text-[#1A1A1A]">
                      {step.visual_checkpoint.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#52524E]">
                      {step.visual_checkpoint.color_cue && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 border border-[#E2E2D0]">
                          Color: {step.visual_checkpoint.color_cue}
                        </span>
                      )}
                      {step.visual_checkpoint.texture_cue && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 border border-[#E2E2D0]">
                          Texture: {step.visual_checkpoint.texture_cue}
                        </span>
                      )}
                    </div>
                  </div>

                  {step.technique_warning && (
                    <div className="flex items-start gap-2 rounded-xl bg-[#F0D7FF]/50 px-3.5 py-2.5 text-xs text-[#1A1A1A]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#034F46]" />
                      <span>{step.technique_warning}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
