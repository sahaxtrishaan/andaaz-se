"use client";

import { useRef, useState } from "react";
import { Camera, CheckCircle2, Flame, Loader2, Mic, Volume2 } from "lucide-react";
import { RecipeStep, SousChefResponse } from "@/types/recipe";

interface SousChefLiveProps {
  step: RecipeStep;
}

export function SousChefLive({ step }: SousChefLiveProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [query, setQuery] = useState("Kya mera masala bhun gaya hai?");
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SousChefResponse | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraActive(false);
    }
  };

  const captureFrameBase64 = (): string => {
    if (!videoRef.current || !cameraActive) return "";
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8).split(",")[1] || "";
  };

  const speakFeedback = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCheckPan = async () => {
    setLoading(true);
    const liveFrameB64 = captureFrameBase64();
    const apiUrl = process.env.NEXT_PUBLIC_SOUS_CHEF_API_URL;

    try {
      if (apiUrl && liveFrameB64) {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            live_frame_base64: liveFrameB64,
            reference_frame_s3_uri: step.reference_frame_s3_uri,
            visual_checkpoint: step.visual_checkpoint.description,
            user_query: query,
            language_code: languageCode,
          }),
        });
        const data: SousChefResponse = await res.json();
        setResponse(data);
        speakFeedback(data.localized_feedback || data.feedback_text);
      } else {
        // Hackathon demo fallback when backend endpoint or webcam is not connected
        await new Promise((r) => setTimeout(r, 700));
        const simulated: SousChefResponse = {
          verdict: "NEEDS_MORE_TIME",
          feedback_text:
            "Almost there! Give it 2 more minutes on medium-low heat until you see clear ghee beads along the pan edges.",
          localized_feedback:
            languageCode === "hi-IN"
              ? "लगभग तैयार है! धीमी आंच पर 2 मिनट और भूनें जब तक किनारों से घी अलग न दिखने लगे।"
              : "Almost there! Give it 2 more minutes on medium-low heat until clear ghee separates at the edges.",
        };
        setResponse(simulated);
        speakFeedback(simulated.localized_feedback || simulated.feedback_text);
      }
    } finally {
      setLoading(false);
    }
  };

  const verdictBadgeStyle =
    response?.verdict === "READY"
      ? "bg-[#034F46] text-[#FFFFEB]"
      : response?.verdict === "HEAT_TOO_HIGH"
      ? "bg-red-700 text-white"
      : "bg-[#F0D7FF] text-[#1A1A1A]";

  return (
    <div className="rounded-3xl border border-[#E2E2D0] bg-white p-7 shadow-sm">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0D7FF] px-3 py-1 text-xs font-semibold text-[#1A1A1A]">
            <Flame className="h-3.5 w-3.5 text-[#034F46]" />
            Real-Time Visual Sous-Chef (Bedrock Nova Lite + Polly)
          </span>
          <h3 className="font-serif-editorial mt-2 text-3xl font-medium text-[#1A1A1A]">
            Step {step.step_number}: Compare your pan live
          </h3>
        </div>

        <select
          value={languageCode}
          onChange={(e) => setLanguageCode(e.target.value)}
          className="rounded-full border border-[#E2E2D0] bg-[#FFFFEB] px-4 py-2 text-sm font-medium text-[#1A1A1A] outline-none focus:border-[#034F46]"
        >
          <option value="hi-IN">Voice: Hindi (Kajal)</option>
          <option value="en-IN">Voice: Indian English (Kajal)</option>
          <option value="bn-IN">Voice: Bengali</option>
          <option value="ta-IN">Voice: Tamil</option>
        </select>
      </div>

      {/* Split Screen */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Reference Checkpoint */}
        <div className="rounded-2xl border border-[#E2E2D0] bg-[#F6F6DF] p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#034F46]">
            Dadi’s Reference Checkpoint
          </p>
          <img
            src={step.reference_frame_url}
            alt="Reference cooking stage"
            className="h-60 w-full rounded-xl object-cover"
          />
          <p className="mt-3 text-sm font-medium text-[#1A1A1A]">
            Target: {step.visual_checkpoint.description}
          </p>
        </div>

        {/* Right: User Live Camera */}
        <div className="rounded-2xl border border-[#E2E2D0] bg-[#FFFFEB] p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52524E]">
              Your Live Pan Camera
            </p>
            {!cameraActive && (
              <button
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#034F46] px-3 py-1 text-xs font-medium text-[#FFFFEB] hover:bg-[#023B34]"
              >
                <Camera className="h-3.5 w-3.5" />
                Enable Webcam
              </button>
            )}
          </div>

          <div className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E2E2D0] bg-[#1A1A1A]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
            />
            {!cameraActive && (
              <div className="px-6 text-center text-sm text-[#FFFFEB]/80">
                <Camera className="mx-auto mb-2 h-8 w-8 text-[#F0D7FF]" />
                Enable webcam to stream your pan, or click “Check My Pan” below to run a demo verification.
              </div>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Mic className="absolute left-3.5 top-3 h-4 w-4 text-[#52524E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask in any Indian language..."
                className="w-full rounded-full border border-[#E2E2D0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1A1A1A] outline-none focus:border-[#034F46]"
              />
            </div>
            <button
              onClick={handleCheckPan}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-[#034F46] px-5 py-2.5 text-sm font-medium text-[#FFFFEB] transition-colors hover:bg-[#023B34] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 text-[#F0D7FF]" />}
              <span>Check My Pan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Verdict Banner */}
      {response && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#034F46]/25 bg-[#034F46]/[0.05] p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${verdictBadgeStyle}`}>
              VERDICT: {response.verdict}
            </span>
            <p className="text-base font-medium text-[#1A1A1A]">
              {response.localized_feedback || response.feedback_text}
            </p>
            {response.localized_feedback && response.localized_feedback !== response.feedback_text && (
              <p className="text-xs text-[#52524E]">{response.feedback_text}</p>
            )}
          </div>
          <button
            onClick={() => speakFeedback(response.localized_feedback || response.feedback_text)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#034F46] bg-white px-4 py-2 text-xs font-semibold text-[#034F46] hover:bg-[#F6F6DF]"
          >
            <Volume2 className="h-4 w-4" />
            Replay Voice
          </button>
        </div>
      )}
    </div>
  );
}
