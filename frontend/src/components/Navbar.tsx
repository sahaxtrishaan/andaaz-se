"use client";

import { ChefHat, Sparkles } from "lucide-react";

interface NavbarProps {
  activeSection: "ingest" | "timeline" | "souschef";
  onNavigate: (section: "ingest" | "timeline" | "souschef") => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E2D0] bg-[#FFFFEB]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button
          onClick={() => onNavigate("ingest")}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#034F46] text-[#FFFFEB]">
            <ChefHat className="h-4 w-4" />
          </span>
          <span className="font-serif-editorial text-2xl font-semibold tracking-tight text-[#1A1A1A]">
            Andaaz Se
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-full border border-[#E2E2D0] bg-[#F6F6DF] p-1 md:flex">
          {[
            { id: "ingest" as const, label: "1. Video Ingestion" },
            { id: "timeline" as const, label: "2. Recipe & Scaler" },
            { id: "souschef" as const, label: "3. Live Sous-Chef" },
          ].map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-[#034F46] text-[#FFFFEB] shadow-sm"
                    : "text-[#52524E] hover:text-[#1A1A1A]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => onNavigate("souschef")}
          className="inline-flex items-center gap-2 rounded-full bg-[#034F46] px-5 py-2.5 text-sm font-medium text-[#FFFFEB] transition-colors hover:bg-[#023B34]"
        >
          <Sparkles className="h-4 w-4 text-[#F0D7FF]" />
          <span>Launch Sous-Chef</span>
        </button>
      </div>
    </header>
  );
}
