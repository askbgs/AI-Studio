"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Progress that eases toward 95% over roughly `etaSeconds` while `active`,
 * then holds until `finished` jumps it to 100%. The image APIs don't report
 * real progress, so this paces the bar by the model's typical duration.
 */
export function useSimulatedProgress(active: boolean, etaSeconds: number, finished = false) {
  const [progress, setProgress] = useState(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }
    startRef.current = Date.now();
    setProgress(1);
    const timer = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      // ~85% at the typical time, then creeps slowly toward 95%.
      const eased = 95 * (1 - Math.exp((-2.1 * elapsed) / Math.max(etaSeconds, 1)));
      setProgress((prev) => Math.max(prev, Math.min(95, Math.round(eased))));
    }, 200);
    return () => clearInterval(timer);
  }, [active, etaSeconds]);

  return finished ? 100 : progress;
}

export function progressStage(progress: number): string {
  if (progress >= 100) return "Done";
  if (progress < 15) return "Processing…";
  if (progress < 45) return "Creating image…";
  if (progress < 75) return "Adding details…";
  if (progress < 92) return "Refining…";
  return "Finalizing…";
}
