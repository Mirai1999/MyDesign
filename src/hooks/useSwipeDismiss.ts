import { useCallback, useRef, useState, type CSSProperties, type PointerEvent } from "react";

export interface UseSwipeDismissOptions {
  enabled: boolean;
  onDismiss: () => void;
  thresholdPx?: number;
  velocityThreshold?: number;
}

export interface UseSwipeDismissResult {
  dragOffsetY: number;
  isDragging: boolean;
  handleProps: {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLElement>) => void;
    onPointerUp: (event: PointerEvent<HTMLElement>) => void;
    onPointerCancel: () => void;
  };
  surfaceStyle: CSSProperties;
}

/**
 * Interactive downward drag-to-dismiss gesture for mobile BottomSheets and ActionSheets.
 * Applies 1:1 follow downward, subtle rubber-band resistance upward, and velocity/distance snap.
 */
export function useSwipeDismiss({
  enabled,
  onDismiss,
  thresholdPx = 92,
  velocityThreshold = 0.55,
}: UseSwipeDismissOptions): UseSwipeDismissResult {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const activePointerId = useRef<number | null>(null);

  const reset = useCallback(() => {
    startYRef.current = null;
    activePointerId.current = null;
    setIsDragging(false);
    setDragOffsetY(0);
  }, []);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!enabled || event.button !== 0) return;
      startYRef.current = event.clientY;
      startTimeRef.current = Date.now();
      activePointerId.current = event.pointerId;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore in jsdom or synthetic pointer environments
      }
    },
    [enabled],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (startYRef.current === null || activePointerId.current !== event.pointerId) {
        return;
      }
      const delta = event.clientY - startYRef.current;
      if (delta >= 0) {
        setDragOffsetY(delta);
      } else {
        // Gentle upward rubber-band resistance
        setDragOffsetY(Math.max(-18, delta * 0.18));
      }
    },
    [],
  );

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (startYRef.current === null || activePointerId.current !== event.pointerId) {
        return;
      }
      const delta = event.clientY - startYRef.current;
      const elapsed = Math.max(1, Date.now() - startTimeRef.current);
      const velocity = delta / elapsed;

      reset();
      if (delta >= thresholdPx || (delta > 32 && velocity >= velocityThreshold)) {
        onDismiss();
      }
    },
    [onDismiss, reset, thresholdPx, velocityThreshold],
  );

  const surfaceStyle: CSSProperties = isDragging
    ? {
        transform: `translateY(${dragOffsetY}px)`,
        transition: "none",
      }
    : dragOffsetY !== 0
      ? {
          transform: "translateY(0px)",
        }
      : {};

  return {
    dragOffsetY,
    isDragging,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: reset,
    },
    surfaceStyle,
  };
}
