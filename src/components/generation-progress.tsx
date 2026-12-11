"use client";

import { Loader2 } from "lucide-react";
import { progressStage } from "@/hooks/use-simulated-progress";

interface GenerationProgressProps {
  progress: number;
  count: number;
  aspectRatio: string;
}

const RATIO_CLASS: Record<string, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:2": "aspect-[3/2]",
  "16:9": "aspect-video",
  "9:16": "aspect-[9/16]",
};

export function GenerationProgress({ progress, count, aspectRatio }: GenerationProgressProps) {
  const stage = progressStage(progress);
  const ratio = RATIO_CLASS[aspectRatio] ?? "aspect-square";

  return (
    <div className="space-y-4">
      <div className={`grid gap-4 ${count > 1 ? "sm:grid-cols-2" : ""}`}>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={`relative ${ratio} w-full max-h-[520px] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]`}
          >
            {/* soft moving glow, like a blurred image coming into focus */}
            <div
              className="absolute inset-0 opacity-70 blur-2xl transition-[filter] duration-700"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, rgba(34,211,238,0.35), transparent 55%), radial-gradient(circle at 70% 70%, rgba(129,140,248,0.35), transparent 55%)",
                filter: `blur(${Math.max(8, 48 - progress * 0.4)}px)`,
              }}
            />
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/5 via-transparent to-white/5" />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
              <span className="text-4xl font-semibold tabular-nums text-white">
                {progress}%
              </span>
              <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                {stage}
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
