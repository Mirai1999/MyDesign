import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from "react";

export type OverlayPlacement = "bottom" | "top";
export type OverlayAlign = "start" | "center" | "end";

export interface OverlayPosition {
  top: number;
  left: number;
  placement: OverlayPlacement;
  ready: boolean;
}

export interface UseOverlayPositionOptions {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
  placement?: OverlayPlacement;
  align?: OverlayAlign;
  gap?: number;
  margin?: number;
  matchAnchorWidth?: boolean;
}

/**
 * Unified floating overlay positioning engine (Portal anchor + auto viewport flip + clamp).
 * Eliminates duplicated getBoundingClientRect code across Tooltip, PopoverMenu, Select, and Pickers.
 */
export function useOverlayPosition({
  open,
  anchorRef,
  floatingRef,
  placement = "bottom",
  align = "start",
  gap = 6,
  margin = 12,
  matchAnchorWidth = false,
}: UseOverlayPositionOptions): OverlayPosition & { minWidth?: number } {
  const [pos, setPos] = useState<OverlayPosition & { minWidth?: number }>({
    top: -9999,
    left: -9999,
    placement,
    ready: false,
  });

  const update = useCallback(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!anchor || !floating) return;

    const anchorRect = anchor.getBoundingClientRect();
    const floatRect = floating.getBoundingClientRect();
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;

    const effectiveWidth = matchAnchorWidth
      ? Math.max(floatRect.width, anchorRect.width)
      : floatRect.width;

    const fitsBottom = anchorRect.bottom + gap + floatRect.height <= vh - margin;
    const fitsTop = anchorRect.top - gap - floatRect.height >= margin;

    let resolvedPlacement: OverlayPlacement = placement;
    if (placement === "bottom" && !fitsBottom && fitsTop) {
      resolvedPlacement = "top";
    } else if (placement === "top" && !fitsTop && fitsBottom) {
      resolvedPlacement = "bottom";
    }

    let top =
      resolvedPlacement === "bottom"
        ? anchorRect.bottom + gap
        : anchorRect.top - gap - floatRect.height;

    if (top + floatRect.height > vh - margin) {
      top = Math.max(margin, vh - floatRect.height - margin);
    }
    if (top < margin) {
      top = margin;
    }

    let left: number;
    if (align === "end") {
      left = anchorRect.right - effectiveWidth;
    } else if (align === "center") {
      left = anchorRect.left + anchorRect.width / 2 - effectiveWidth / 2;
    } else {
      left = anchorRect.left;
    }

    if (left + effectiveWidth > vw - margin) {
      left = vw - effectiveWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }

    setPos({
      top: Math.round(top),
      left: Math.round(left),
      placement: resolvedPlacement,
      ready: true,
      minWidth: matchAnchorWidth ? Math.round(anchorRect.width) : undefined,
    });
  }, [anchorRef, floatingRef, placement, align, gap, margin, matchAnchorWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    update();
  }, [open, update]);

  useEffect(() => {
    if (!open) return;

    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update, { passive: true });

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(update);
      if (anchorRef.current) ro.observe(anchorRef.current);
      if (floatingRef.current) ro.observe(floatingRef.current);
    }

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
      ro?.disconnect();
    };
  }, [open, anchorRef, floatingRef, update]);

  return pos;
}
