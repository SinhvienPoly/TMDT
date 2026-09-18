"use client";

import { useState } from "react";
import { RefreshCw, Sparkles, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [retrySuccess, setRetrySuccess] = useState(false);
  const [glitch, setGlitch] = useState(false);
  const router = useRouter();

  const handleRetry = () => {
    if (isRetrying) return;
    setIsRetrying(true);
    setGlitch(true);
    router.refresh(); // Trigger a refresh of the current route
    // Simulate system reconnect retry scan
    setTimeout(() => {
      setGlitch(false);
    }, 400);

    setTimeout(() => {
      setIsRetrying(false);

      // Reset status back to normal error state after a brief moment
      setTimeout(() => setRetrySuccess(false), 3000);
    }, 1200);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0d0f18] text-slate-100 flex flex-col items-center justify-center p-6 overflow-hidden select-none font-sans">
      {/* Background Cyber-Grid */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#00f3ff 1px, transparent 1px), linear-gradient(90deg, #00f3ff 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }}
      />

      {/* Glow Effects */}
      <div className="absolute w-72 h-72 bg-pink-500/20 rounded-full blur-[120px] pointer-events-none -top-10 -left-10" />
      <div className="absolute w-72 h-72 bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none -bottom-10 -right-10" />

      {/* Main Glassmorphism Card */}
      {}
      <div className="relative z-10 w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center space-y-6">
        {/* Anime Mascot SVG Illustration */}
        {}
        <div className="relative w-44 h-44 flex items-center justify-center">
          {/* Animated Neon Rings */}
          <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-[spin_12s_linear_infinite]" />
          <div className="absolute inset-2 rounded-full border border-pink-500/30 animate-[spin_8s_linear_infinite_reverse]" />
          <div className="absolute inset-6 rounded-full bg-linear-to-tr from-pink-500/10 to-cyan-500/10 blur-md" />

          {/* Anime Chibi Character */}
          <svg
            viewBox="0 0 200 200"
            className={`w-36 h-36 relative z-10 transition-transform duration-200 ${
              glitch ? "translate-x-1 -skew-x-6" : ""
            }`}
          >
            {/* Outer Hair / Head Hood */}
            <path
              d="M 40 100 Q 30 35 100 25 Q 170 35 160 100 Q 170 165 100 170 Q 30 165 40 100 Z"
              fill="#181d2e"
              stroke="#00f3ff"
              strokeWidth="2.5"
            />

            {/* Cat / Cyber Ears */}
            <path d="M 48 65 Q 25 30 60 40 Z" fill="#ff007f" />
            <path d="M 152 65 Q 175 30 140 40 Z" fill="#00f3ff" />

            {/* Face Visor Display */}
            <rect
              x="55"
              y="75"
              width="90"
              height="38"
              rx="10"
              fill="#0b0e14"
              stroke="#ff007f"
              strokeWidth="2"
            />

            {/* Expressive Visor Eyes */}
            {isRetrying ? (
              /* Loading / Scanning Eyes */
              <g className="animate-pulse">
                <circle cx="80" cy="94" r="5" fill="#00f3ff" />
                <circle cx="120" cy="94" r="5" fill="#00f3ff" />
              </g>
            ) : retrySuccess ? (
              /* Happy Eyes */
              <g>
                <path
                  d="M 72 96 Q 80 86 88 96"
                  stroke="#10b981"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M 112 96 Q 120 86 128 96"
                  stroke="#10b981"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              /* Standard Error Eyes (X Eyes) */
              <g>
                <path
                  d="M 74 88 L 86 100 M 86 88 L 74 100"
                  stroke="#00f3ff"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M 114 88 L 126 100 M 126 88 L 114 100"
                  stroke="#ff007f"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Cyber Antenna */}
            <line
              x1="100"
              y1="25"
              x2="100"
              y2="10"
              stroke="#00f3ff"
              strokeWidth="2"
            />
            <circle
              cx="100"
              cy="8"
              r="4"
              fill="#ff007f"
              className="animate-ping"
            />
          </svg>
        </div>

        {/* Error Code & Text */}
        {}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 font-mono text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>ERROR 404 // {error.message}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            Mất kết nối không gian!
          </h1>

          <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
            Trang bạn đang tìm kiếm đã trôi dạt vào Cyber-Void hoặc không tồn
            tại.
          </p>
        </div>

        {/* Interactive Retry Button */}
        {}
        <div className="w-full pt-2">
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg ${
              retrySuccess
                ? "bg-emerald-500 text-white shadow-emerald-500/30"
                : "bg-linear-to-r from-pink-500 via-purple-600 to-cyan-500 text-white shadow-pink-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98]"
            } disabled:opacity-80`}
          >
            <RefreshCw
              className={`w-4 h-4 ${isRetrying ? "animate-spin" : ""}`}
            />
            <span>{isRetrying ? "Đang thử lại..." : "Thử lại (Retry)"}</span>
            <Sparkles className="w-4 h-4 opacity-70" />
          </button>
        </div>

        {/* Footer Japanese Subtext */}
        <div className="text-[11px] font-mono text-slate-500 tracking-wider">
          再試行ボタンを押してください
        </div>
      </div>
    </div>
  );
}
