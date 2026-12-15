"use client";

import { useState } from "react";
import { ArrowRight, Eye, Languages, Mic, Sparkles } from "lucide-react";
import { FlowWaveShowcase } from "@/components/FlowWaveShowcase";
import { Navbar } from "@/components/Navbar";
import { PortionScaler } from "@/components/PortionScaler";
import { RecipeTimeline } from "@/components/RecipeTimeline";
import { SousChefLive } from "@/components/SousChefLive";
import { VideoUploader } from "@/components/VideoUploader";
import { DEMO_RECIPES } from "@/data/demoRecipes";
import { ScriptLanguage } from "@/types/recipe";

export default function HomePage() {
  const [activeSection, setActiveSection] = useState<"ingest" | "timeline" | "souschef">("ingest");
  const [selectedRecipeId, setSelectedRecipeId] = useState(DEMO_RECIPES[0].recipe_id);
  const [scriptLang, setScriptLang] = useState<ScriptLanguage>("english");
  const [servings, setServings] = useState(4);
  const [activeStepNumber, setActiveStepNumber] = useState(1);

  const currentRecipe =
    DEMO_RECIPES.find((r) => r.recipe_id === selectedRecipeId) || DEMO_RECIPES[0];
  const currentStep =
    currentRecipe.steps.find((s) => s.step_number === activeStepNumber) ||
    currentRecipe.steps[0];

  return (
    <div className="min-h-screen bg-[#FFFFEB] text-[#1A1A1A]">
      <Navbar activeSection={activeSection} onNavigate={setActiveSection} />

      {/* Editorial Hero (Wispr Flow aesthetic) */}
      <section className="mx-auto max-w-5xl px-6 pb-12 pt-16 text-center md:pt-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E2D0] bg-[#F0D7FF]/60 px-4 py-1.5 text-xs font-semibold text-[#1A1A1A]">
          <Sparkles className="h-3.5 w-3.5 text-[#034F46]" />
          <span>Built on AWS Strands Agents · Bedrock Nova · Transcribe · Polly</span>
        </div>

        <h1 className="font-serif-editorial mx-auto mt-6 max-w-4xl text-5xl font-normal leading-[1.08] tracking-tight text-[#1A1A1A] sm:text-6xl md:text-7xl">
          Preserve every <em className="italic text-[#034F46]">“thoda sa”</em> and{" "}
          <em className="italic text-[#034F46]">“ek mutthi”</em> in your family’s kitchen.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#52524E]">
          Turn unscripted vernacular cooking videos across 10+ Indian languages into exact
          gram measurements, native-script recipe cards, and a real-time camera sous-chef.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setActiveSection("timeline")}
            className="inline-flex items-center gap-2 rounded-full bg-[#034F46] px-7 py-3.5 text-base font-medium text-[#FFFFEB] shadow-sm transition-colors hover:bg-[#023B34]"
          >
            <span>Explore Interactive Recipe</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setActiveSection("souschef")}
            className="inline-flex items-center gap-2 rounded-full border border-[#034F46]/30 bg-white px-7 py-3.5 text-base font-medium text-[#034F46] transition-colors hover:bg-[#F6F6DF]"
          >
            <Mic className="h-4 w-4" />
            <span>Try Live Sous-Chef Mode</span>
          </button>
        </div>

        {/* Language Strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-[#E2E2D0] py-4 text-sm text-[#52524E]">
          <span className="font-medium text-[#1A1A1A]">Pan-India Dialect Support:</span>
          <span>हिन्दी · Hinglish</span>
          <span>বাংলা · Benglish</span>
          <span>தமிழ் · Tanglish</span>
          <span>తెలుగు</span>
          <span>मराठी</span>
          <span>ગુજરાતી</span>
          <span>ਪੰਜਾਬੀ</span>
        </div>
      </section>

      {/* Wispr Flow-style Moving Wave Showcase */}
      <div className="pb-16">
        <FlowWaveShowcase />
      </div>

      {/* Main Interactive Workspace */}
      <main className="mx-auto max-w-6xl px-6 pb-20">
        {activeSection === "ingest" && (
          <VideoUploader
            recipes={DEMO_RECIPES}
            selectedRecipeId={selectedRecipeId}
            onSelectRecipe={(id) => {
              setSelectedRecipeId(id);
              setActiveStepNumber(1);
            }}
            onOpenTimeline={() => setActiveSection("timeline")}
          />
        )}

        {activeSection === "timeline" && (
          <div className="space-y-8">
            <PortionScaler
              recipe={currentRecipe}
              servings={servings}
              onChangeServings={setServings}
            />
            <RecipeTimeline
              recipe={currentRecipe}
              scriptLang={scriptLang}
              onChangeScriptLang={setScriptLang}
              servingScale={servings / currentRecipe.base_servings}
              activeStepNumber={activeStepNumber}
              onSelectStep={setActiveStepNumber}
              onOpenSousChef={(step) => {
                setActiveStepNumber(step.step_number);
                setActiveSection("souschef");
              }}
            />
          </div>
        )}

        {activeSection === "souschef" && <SousChefLive step={currentStep} />}

        {/* Editorial 3-Pillar Feature Grid */}
        <section className="mt-20 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#E2E2D0] bg-white p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0D7FF] text-[#034F46]">
              <Languages className="h-5 w-5" />
            </span>
            <h3 className="font-serif-editorial mt-4 text-2xl font-medium text-[#1A1A1A]">
              Dialect-Aware Audio-Visual Alignment
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
              Amazon Transcribe with custom culinary vocabularies preserves terms like{" "}
              <em>phoron</em>, <em>chaunk</em>, and <em>thalippu</em> while FFmpeg captures every
              pour and sizzle.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E2E2D0] bg-white p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0D7FF] text-[#034F46]">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="font-serif-editorial mt-4 text-2xl font-medium text-[#1A1A1A]">
              Solves the “Thoda Sa” Gap
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
              AWS Strands Agents & Bedrock Nova Pro reconcile vague spoken estimates with ladle
              sizes and hand gestures to output exact grams, katoris, and IFCT macros.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E2E2D0] bg-white p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0D7FF] text-[#034F46]">
              <Eye className="h-5 w-5" />
            </span>
            <h3 className="font-serif-editorial mt-4 text-2xl font-medium text-[#1A1A1A]">
              Real-Time Visual Sous-Chef
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
              Hold your pan up to the camera and ask in your mother tongue. Bedrock Nova Lite +
              Amazon Polly compare your dish against Dadi’s reference frame in real time.
            </p>
          </div>
        </section>
      </main>

      {/* Deep Forest Footer (Wispr Flow signature contrast anchor) */}
      <footer className="bg-[#034F46] px-6 py-12 text-[#FFFFEB]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif-editorial text-2xl font-medium">Andaaz Se</p>
            <p className="mt-1 text-sm text-[#FFFFEB]/75">
              Pan-India Multimodal AI Culinary Heritage & Sous-Chef Platform
            </p>
          </div>
          <p className="text-xs text-[#FFFFEB]/70">
            Powered by AWS Strands Agents · Amazon Bedrock · Transcribe · Translate · Polly
          </p>
        </div>
      </footer>
    </div>
  );
}
