import { useEffect, useState } from "react";

export type PresenceState = "open" | "closing";

export interface UsePresenceResult {
  mounted: boolean;
  state: PresenceState;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Manages mount/unmount lifecycle so overlays play smooth GPU exit animations
 * before unmounting from the DOM.
 */
export function usePresence(open: boolean, exitDurationMs = 180): UsePresenceResult {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    if (exitDurationMs <= 0 || prefersReducedMotion()) {
      setMounted(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setMounted(false);
    }, exitDurationMs);

    return () => window.clearTimeout(timer);
  }, [open, mounted, exitDurationMs]);

  return {
    mounted: open || mounted,
    state: open ? "open" : "closing",
  };
}
