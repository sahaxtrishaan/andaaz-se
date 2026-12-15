"use client";

import { useState } from "react";
import { CheckCircle2, FileVideo, Globe2, Loader2, UploadCloud } from "lucide-react";
import { RecipeManifest } from "@/types/recipe";

interface VideoUploaderProps {
  recipes: RecipeManifest[];
  selectedRecipeId: string;
  onSelectRecipe: (recipeId: string) => void;
  onOpenTimeline: () => void;
}

const DIALECT_OPTIONS = [
  { code: "hi-IN", label: "Hindi / Hinglish (हिन्दी)" },
  { code: "bn-IN", label: "Bengali / Benglish (বাংলা)" },
  { code: "ta-IN", label: "Tamil / Tanglish (தமிழ்)" },
  { code: "te-IN", label: "Telugu (తెలుగు)" },
  { code: "mr-IN", label: "Marathi (मराठी)" },
  { code: "gu-IN", label: "Gujarati (ગુજરાતી)" },
  { code: "pa-IN", label: "Punjabi (ਪੰਜਾਬੀ)" },
];

export function VideoUploader({
  recipes,
  selectedRecipeId,
  onSelectRecipe,
  onOpenTimeline,
}: VideoUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dialect, setDialect] = useState("hi-IN");
  const [pipelineStage, setPipelineStage] = useState<
    "idle" | "extracting" | "synthesizing" | "done"
  >("idle");

  const handleSimulateUpload = () => {
    setPipelineStage("extracting");
    setTimeout(() => setPipelineStage("synthesizing"), 900);
    setTimeout(() => {
      setPipelineStage("done");
      onOpenTimeline();
    }, 1800);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Upload Card */}
      <div className="rounded-3xl border border-[#E2E2D0] bg-white p-7 shadow-sm lg:col-span-7">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0D7FF] px-3 py-1 text-xs font-semibold text-[#1A1A1A]">
              <Globe2 className="h-3.5 w-3.5" />
              Pan-India Audio-Visual Pipeline
            </span>
            <h3 className="font-serif-editorial mt-2 text-2xl font-medium text-[#1A1A1A]">
              Upload an unscripted family cooking video
            </h3>
          </div>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D5D5C0] bg-[#FFFFEB]/60 px-6 py-10 text-center transition-colors hover:border-[#034F46] hover:bg-[#F6F6DF]/60">
          <UploadCloud className="mb-3 h-9 w-9 text-[#034F46]" />
          <span className="text-base font-medium text-[#1A1A1A]">
            {selectedFile ? selectedFile.name : "Drop .mp4 or .mov clip here, or click to browse"}
          </span>
          <span className="mt-1 text-xs text-[#52524E]">
            Preserves regional terms like tadka, phoron, thalippu & resolves “thoda sa” visually
          </span>
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              setSelectedFile(file);
              setPipelineStage("idle");
            }}
          />
        </label>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#52524E]">
              Primary Spoken Dialect
            </label>
            <select
              value={dialect}
              onChange={(e) => setDialect(e.target.value)}
              className="w-full rounded-xl border border-[#E2E2D0] bg-[#FFFFEB] px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#034F46]"
            >
              {DIALECT_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSimulateUpload}
              disabled={pipelineStage === "extracting" || pipelineStage === "synthesizing"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#034F46] px-5 py-2.5 text-sm font-medium text-[#FFFFEB] transition-colors hover:bg-[#023B34] disabled:opacity-60"
            >
              {pipelineStage === "extracting" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Extracting FFmpeg Keyframes...</span>
                </>
              )}
              {pipelineStage === "synthesizing" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Strands Agent + Nova Pro...</span>
                </>
              )}
              {(pipelineStage === "idle" || pipelineStage === "done") && (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#F0D7FF]" />
                  <span>Synthesize Structured Recipe</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Pre-seeded Heritage Library */}
      <div className="rounded-3xl border border-[#E2E2D0] bg-[#F6F6DF] p-7 lg:col-span-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#034F46]">
          Pre-Seeded Heritage Cookbook
        </span>
        <h3 className="font-serif-editorial mt-1 text-2xl font-medium text-[#1A1A1A]">
          Try an instant demo recipe
        </h3>
        <p className="mt-1 text-sm text-[#52524E]">
          Processed through Amazon Transcribe, FFmpeg keyframe sampling, and Bedrock Nova Pro.
        </p>

        <div className="mt-5 space-y-3">
          {recipes.map((recipe) => {
            const active = recipe.recipe_id === selectedRecipeId;
            return (
              <button
                key={recipe.recipe_id}
                onClick={() => {
                  onSelectRecipe(recipe.recipe_id);
                  onOpenTimeline();
                }}
                className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-[#034F46] bg-white shadow-sm"
                    : "border-[#E2E2D0] bg-[#FFFFEB]/80 hover:border-[#034F46]/50"
                }`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#034F46]/10 text-[#034F46]">
                  <FileVideo className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold text-[#1A1A1A]">
                      {recipe.title.english}
                    </p>
                    <span className="shrink-0 rounded-full bg-[#F0D7FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1A1A1A]">
                      {recipe.detected_languages[0]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#52524E]">{recipe.region_or_cuisine}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
