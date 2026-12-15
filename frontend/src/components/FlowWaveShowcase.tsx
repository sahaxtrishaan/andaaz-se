"use client";

import { useEffect, useState } from "react";

const LEFT_STREAM_TEXT =
  "thoda sa ghee... ek mutthi cheeni... konjam uppu... chitikedu pasupu... ghee chhodne tak bhuno... samanya holud... ";

const WAVE_STREAM_TEXT =
  "2 tbsp (30g) Desi Ghee  ·  500g Red Carrots  ·  Checkpoint: Deep orange-red, moisture evaporates  ·  250ml Full-Fat Milk  ·  80g Sugar (1/2 katori)  ·  1/4 tsp Cardamom  ·  2 tbsp (30g) Desi Ghee  ·  500g Red Carrots  ·  Checkpoint: Deep orange-red, moisture evaporates  ·  ";

const WAVE_BAR_HEIGHTS = [8, 14, 10, 22, 28, 18, 32, 24, 30, 16, 26, 14, 20, 12, 8];

export function FlowWaveShowcase() {
  const [offsetPct, setOffsetPct] = useState(0);

  useEffect(() => {
    let frameId: number;
    let start: number | null = null;

    const animate = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      // Flow left-to-right: Raw Video -> Structured Recipe
      setOffsetPct(-50 + ((elapsed * 0.0045) % 50));
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <section className="relative mx-auto mt-10 max-w-6xl px-6">
      <div className="relative grid gap-3 md:grid-cols-12">
        {/* Left Card: Raw Vernacular / Guesswork (matches Wispr "Keyboard 45 wpm") */}
        <div className="relative flex h-[340px] flex-col justify-between overflow-hidden rounded-[28px] border border-[#D8D8C4] bg-[#FFFFEB] p-6 md:col-span-3">
          <div className="text-center">
            <p className="text-xs font-medium tracking-wide text-[#52524E]">Raw Video</p>
            <p className="font-serif-editorial mt-0.5 text-3xl font-normal text-[#1A1A1A] sm:text-4xl">
              Guesswork
            </p>
          </div>

          {/* Flat horizontal slow-moving vernacular stream */}
          <div className="relative my-auto flex items-center overflow-hidden">
            <div className="animate-marquee-slow whitespace-nowrap text-sm text-[#52524E]/80">
              <span>{LEFT_STREAM_TEXT}</span>
              <span>{LEFT_STREAM_TEXT}</span>
            </div>
          </div>

          <div className="h-4" />
        </div>

        {/* Right Card: Andaaz Se Flow Wave (matches Wispr "Flow 220 wpm" + motion blur + curved textPath) */}
        <div className="relative flex h-[340px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#2B1D12] p-6 text-white md:col-span-9">
          {/* Animated warm motion-blur kitchen backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className="animate-pan-blur absolute -inset-10 opacity-90"
              style={{
                background:
                  "radial-gradient(circle at 22% 35%, rgba(25, 118, 138, 0.72), transparent 48%), radial-gradient(circle at 58% 58%, rgba(196, 112, 46, 0.85), transparent 52%), radial-gradient(circle at 82% 28%, rgba(3, 79, 70, 0.8), transparent 45%), linear-gradient(125deg, #1b2a2f 0%, #6b3b1e 48%, #2a180d 100%)",
                filter: "blur(28px) saturate(1.25)",
              }}
            />
            {/* Subtle horizontal motion streaks */}
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/25" />
          </div>

          {/* Top Stat */}
          <div className="relative z-10 text-center">
            <p className="text-xs font-medium tracking-wide text-white/85">Andaaz Se</p>
            <p className="font-serif-editorial mt-0.5 text-3xl font-normal text-white sm:text-4xl">
              100% Exact
            </p>
          </div>

          {/* Curved Sine-Wave SVG TextPath */}
          <div className="relative z-10 my-auto -mx-6">
            <svg
              viewBox="0 0 900 150"
              className="h-32 w-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <path
                  id="andaaz-wave-path"
                  d="M -40 105 C 180 105, 310 38, 500 42 C 690 46, 760 100, 940 102"
                />
              </defs>
              <text
                fill="#FFFFFF"
                fontSize="16.5"
                fontWeight="500"
                letterSpacing="0.01em"
                className="font-sans-ui"
              >
                <textPath href="#andaaz-wave-path" startOffset={`${offsetPct}%`}>
                  {WAVE_STREAM_TEXT}
                </textPath>
              </text>
            </svg>

            {/* Centered Waveform Pill (matches Wispr Flow mic pill) */}
            <div className="pointer-events-none -mt-9 flex justify-center">
              <div className="inline-flex h-11 items-center gap-[3px] rounded-full border border-white/80 bg-white/10 px-5 backdrop-blur-sm">
                {WAVE_BAR_HEIGHTS.map((h, i) => (
                  <span
                    key={i}
                    className="animate-wave-bar w-[2px] rounded-full bg-white"
                    style={{
                      height: `${h}px`,
                      animationDelay: `${i * 0.09}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 h-4" />
        </div>

        {/* Floating Bottom-Left Trust Pill (matches Wispr "23,596 signed up in India...") */}
        <div className="relative z-20 -mt-5 ml-1 inline-flex w-fit items-center gap-2.5 self-start rounded-full border border-[#E2E2D0] bg-white px-4 py-2 text-xs text-[#52524E] shadow-md md:absolute md:-bottom-4 md:left-0 md:mt-0">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F0D7FF] ring-2 ring-[#034F46]/25" />
          <span>
            <strong className="font-semibold text-[#1A1A1A]">12,480</strong> family recipes
            preserved in India <span className="mx-1.5">•</span>{" "}
            <strong className="font-semibold text-[#1A1A1A]">10+</strong> regional dialects
          </span>
        </div>
      </div>
    </section>
  );
}
