import { useSyncExternalStore } from "react";

export type BreakpointTier = "xs" | "sm" | "md" | "lg" | "xl";
export type ShellMode = "mobile" | "compact-landscape" | "tablet" | "desktop";

export interface ViewportProfile {
  width: number;
  height: number;
  breakpoint: BreakpointTier;
  shellMode: ShellMode;
  isMobileShell: boolean;
  isCompactLandscape: boolean;
  isCoarsePointer: boolean;
  keyboardOpen: boolean;
}

function classifyBreakpoint(width: number): BreakpointTier {
  if (width <= 374) return "xs";
  if (width <= 767) return "sm";
  if (width <= 1023) return "md";
  if (width <= 1279) return "lg";
  return "xl";
}

function computeProfile(): ViewportProfile {
  if (typeof window === "undefined") {
    return {
      width: 1280,
      height: 800,
      breakpoint: "xl",
      shellMode: "desktop",
      isMobileShell: false,
      isCompactLandscape: false,
      isCoarsePointer: false,
      keyboardOpen: false,
    };
  }

  const width = Math.round(window.visualViewport?.width ?? window.innerWidth);
  const height = Math.round(window.visualViewport?.height ?? window.innerHeight);
  const breakpoint = classifyBreakpoint(width);
  const isCoarsePointer = Boolean(
    window.matchMedia?.("(pointer: coarse)").matches,
  );
  const isCompactLandscape = height <= 480 && width > height;

  let shellMode: ShellMode;
  if (isCompactLandscape) {
    shellMode = "compact-landscape";
  } else if (breakpoint === "xs" || breakpoint === "sm") {
    shellMode = "mobile";
  } else if (breakpoint === "md") {
    shellMode = "tablet";
  } else {
    shellMode = "desktop";
  }

  const vv = window.visualViewport;
  const activeTag = document.activeElement?.tagName;
  const isInputFocused =
    activeTag === "INPUT" ||
    activeTag === "TEXTAREA" ||
    activeTag === "SELECT" ||
    Boolean((document.activeElement as HTMLElement | null)?.isContentEditable);
  const rawDelta = vv ? window.innerHeight - vv.height - vv.offsetTop : 0;
  const keyboardOpen = isCoarsePointer && isInputFocused && rawDelta > 120;

  return {
    width,
    height,
    breakpoint,
    shellMode,
    isMobileShell: shellMode === "mobile" || shellMode === "compact-landscape",
    isCompactLandscape,
    isCoarsePointer,
    keyboardOpen,
  };
}

let cachedProfile: ViewportProfile = computeProfile();
let initialized = false;
const listeners = new Set<() => void>();

function syncDom(profile: ViewportProfile) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.myBp = profile.breakpoint;
  root.dataset.myShell = profile.shellMode;
  root.dataset.myKeyboard = profile.keyboardOpen ? "open" : "closed";

  if (typeof window !== "undefined") {
    const vv = window.visualViewport;
    if (vv) {
      root.style.setProperty("--my-vvh", `${Math.round(vv.height)}px`);
      const kb = profile.keyboardOpen
        ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))
        : 0;
      root.style.setProperty("--my-kb-inset", `${kb}px`);
    }
  }
}

function updateProfile() {
  const next = computeProfile();
  if (
    next.width === cachedProfile.width &&
    next.height === cachedProfile.height &&
    next.breakpoint === cachedProfile.breakpoint &&
    next.shellMode === cachedProfile.shellMode &&
    next.isCoarsePointer === cachedProfile.isCoarsePointer &&
    next.keyboardOpen === cachedProfile.keyboardOpen
  ) {
    return;
  }
  cachedProfile = next;
  syncDom(next);
  listeners.forEach((listener) => listener());
}

export function initViewportRuntime(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  cachedProfile = computeProfile();
  syncDom(cachedProfile);

  window.addEventListener("resize", updateProfile, { passive: true });
  window.addEventListener("orientationchange", updateProfile, { passive: true });
  window.visualViewport?.addEventListener("resize", updateProfile, { passive: true });
  document.addEventListener("focusin", updateProfile, true);
  document.addEventListener("focusout", updateProfile, true);
}

function subscribe(listener: () => void): () => void {
  initViewportRuntime();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getViewportProfile(): ViewportProfile {
  return cachedProfile;
}

export function useViewportProfile(): ViewportProfile {
  return useSyncExternalStore(subscribe, getViewportProfile, getViewportProfile);
}
