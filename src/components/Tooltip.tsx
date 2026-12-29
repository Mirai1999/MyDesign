import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HelpCircle } from "lucide-react";
import { useOverlayPosition, type OverlayAlign, type OverlayPlacement } from "../hooks/useOverlayPosition";
import { usePresence } from "../hooks/usePresence";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: OverlayPlacement;
  align?: OverlayAlign;
  disabled?: boolean;
  className?: string;
}

export function Tooltip({
  content,
  children,
  placement = "top",
  align = "center",
  disabled = false,
  className = "",
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const touchMode = useRef(false);

  const isOpen = open && !disabled;
  const presence = usePresence(isOpen, 140);
  const pos = useOverlayPosition({
    open: presence.mounted,
    anchorRef,
    floatingRef,
    placement,
    align,
    gap: 8,
  });

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target)) return;
      if (floatingRef.current?.contains(target)) return;
      setOpen(false);
      touchMode.current = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <span
        ref={anchorRef}
        className={`my-tooltip-anchor${className ? ` ${className}` : ""}`}
        aria-describedby={isOpen ? tooltipId : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch" && !disabled) setOpen(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") setOpen(false);
        }}
        onFocusCapture={() => {
          if (!touchMode.current && !disabled) setOpen(true);
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setOpen(false);
          }
        }}
        onPointerDown={(event) => {
          touchMode.current = event.pointerType === "touch";
        }}
        onClick={() => {
          if (touchMode.current && !disabled) {
            setOpen((prev) => !prev);
            touchMode.current = false;
          }
        }}
      >
        {children}
      </span>

      {presence.mounted && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={floatingRef}
              id={tooltipId}
              role="tooltip"
              data-state={presence.state}
              data-placement={pos.placement}
              className="my-tooltip"
              style={{
                top: pos.top,
                left: pos.left,
                visibility: pos.ready ? "visible" : "hidden",
              }}
            >
              {content}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export interface HelpTooltipProps {
  label: string;
  content: ReactNode;
  placement?: OverlayPlacement;
}

export function HelpTooltip({ label, content, placement = "top" }: HelpTooltipProps) {
  return (
    <Tooltip content={content} placement={placement}>
      <button type="button" className="my-help-trigger my-hit-target" aria-label={label}>
        <HelpCircle size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
