// ============================================================
// Cybertrunk Investment – Reusable Preloader Component
// ============================================================

import * as React from "react";
import { TrendingUp } from "lucide-react";

interface PreloaderProps {
  fullscreen?: boolean;
  message?: string;
}

export function Preloader({
  fullscreen = false,
  message = "Initializing secure protocols...",
}: PreloaderProps) {
  const containerClasses = fullscreen
    ? "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md"
    : "flex flex-col items-center justify-center py-12 px-4 w-full";

  return (
    <div className={containerClasses}>
      <div className="relative flex flex-col items-center">
        {/* Glowing aura */}
        <div className="absolute -inset-10 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-full blur-3xl opacity-20 animate-pulse" />

        {/* Outer rotating ring */}
        <div className="relative h-20 w-20 rounded-full border-2 border-slate-800/80 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-transparent border-t-blue-500 border-r-emerald-400 animate-spin" style={{ animationDuration: "1s" }} />
          <div className="absolute inset-2 rounded-full border-b-2 border-l-2 border-transparent border-b-blue-600/30 border-l-emerald-500/30 animate-spin" style={{ animationDuration: "1.5s", animationDirection: "reverse" }} />

          {/* Center logo */}
          <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
        </div>

        {/* Pulsing Text */}
        <div className="mt-6 flex flex-col items-center gap-1.5">
          <span className="text-sm font-bold tracking-wider text-slate-200 uppercase animate-pulse">
            Cybertrunk Engine
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {message}
          </span>
        </div>

        {/* Subtle running indicator */}
        <div className="mt-4 flex items-center gap-1">
          <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}
