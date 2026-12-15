"use client";

import { Flame, Users } from "lucide-react";
import { RecipeManifest } from "@/types/recipe";

interface PortionScalerProps {
  recipe: RecipeManifest;
  servings: number;
  onChangeServings: (servings: number) => void;
}

export function PortionScaler({
  recipe,
  servings,
  onChangeServings,
}: PortionScalerProps) {
  const scale = servings / recipe.base_servings;
  const totalKcal = Math.round(recipe.macros.total_calories_kcal * scale);
  const perServingKcal = Math.round(recipe.macros.per_serving_calories_kcal);
  const protein = (recipe.macros.per_serving_protein_g).toFixed(1);
  const carbs = (recipe.macros.per_serving_carbs_g).toFixed(1);
  const fat = (recipe.macros.per_serving_fat_g).toFixed(1);

  return (
    <div className="rounded-3xl border border-[#E2E2D0] bg-[#F6F6DF] p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#034F46]">
            <Users className="h-4 w-4" />
            <span>Dynamic Portion & Macro Scaler (IFCT)</span>
          </div>
          <h3 className="font-serif-editorial mt-1 text-2xl font-medium text-[#1A1A1A]">
            Cooking for <span className="text-[#034F46]">{servings}</span> people
          </h3>
        </div>

        <div className="flex items-center gap-4 sm:w-72">
          <span className="text-xs font-medium text-[#52524E]">2</span>
          <input
            type="range"
            min={2}
            max={10}
            step={1}
            value={servings}
            onChange={(e) => onChangeServings(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[#034F46]"
          />
          <span className="text-xs font-medium text-[#52524E]">10</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E2D0] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#52524E]">
            <Flame className="h-3.5 w-3.5 text-[#034F46]" />
            <span>Per Serving</span>
          </div>
          <p className="mt-1 text-xl font-semibold text-[#1A1A1A]">{perServingKcal} kcal</p>
          <p className="text-[11px] text-[#52524E]">Total batch: {totalKcal} kcal</p>
        </div>
        <div className="rounded-2xl border border-[#E2E2D0] bg-white p-4">
          <p className="text-xs text-[#52524E]">Protein</p>
          <p className="mt-1 text-xl font-semibold text-[#1A1A1A]">{protein}g</p>
          <p className="text-[11px] text-[#52524E]">per serving</p>
        </div>
        <div className="rounded-2xl border border-[#E2E2D0] bg-white p-4">
          <p className="text-xs text-[#52524E]">Carbs</p>
          <p className="mt-1 text-xl font-semibold text-[#1A1A1A]">{carbs}g</p>
          <p className="text-[11px] text-[#52524E]">per serving</p>
        </div>
        <div className="rounded-2xl border border-[#E2E2D0] bg-white p-4">
          <p className="text-xs text-[#52524E]">Fats (Ghee/Oil)</p>
          <p className="mt-1 text-xl font-semibold text-[#1A1A1A]">{fat}g</p>
          <p className="text-[11px] text-[#52524E]">per serving</p>
        </div>
      </div>
    </div>
  );
}
