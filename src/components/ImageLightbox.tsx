import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { usePresence } from "../hooks/usePresence";
import { useScrollLock } from "../hooks/useScrollLock";

export interface LightboxImageItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface ImageLightboxProps {
  open: boolean;
  images: ReadonlyArray<LightboxImageItem>;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function ImageLightbox({
  open,
  images,
  index,
  onIndexChange,
  onClose,
  returnFocusRef,
}: ImageLightboxProps) {
  const presence = usePresence(open, 180);
  const [scale, setScale] = useState(1);
  const swipeStartX = useRef<number | null>(null);

  const safeIndex = Math.max(0, Math.min(index, Math.max(0, images.length - 1)));
  const current = images[safeIndex];

  const rootRef = useFocusTrap<HTMLDivElement>({
    active: open,
    onEscape: onClose,
    returnFocusRef,
  });
  useScrollLock(open);

  useEffect(() => {
    setScale(1);
  }, [safeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && safeIndex > 0) {
        event.preventDefault();
        onIndexChange(safeIndex - 1);
      } else if (event.key === "ArrowRight" && safeIndex < images.length - 1) {
        event.preventDefault();
        onIndexChange(safeIndex + 1);
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setScale((s) => Math.min(3, Number((s + 0.5).toFixed(2))));
      } else if (event.key === "-") {
        event.preventDefault();
        setScale((s) => Math.max(1, Number((s - 0.5).toFixed(2))));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, safeIndex, images.length, onIndexChange]);

  if (!presence.mounted || !current || typeof document === "undefined") return null;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (scale > 1) return;
    swipeStartX.current = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const deltaX = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (deltaX <= -56 && safeIndex < images.length - 1) {
      onIndexChange(safeIndex + 1);
    } else if (deltaX >= 56 && safeIndex > 0) {
      onIndexChange(safeIndex - 1);
    }
  };

  return createPortal(
    <div
      ref={rootRef}
      className="my-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`图片预览 ${safeIndex + 1} / ${images.length}`}
      data-my-overlay
      data-state={presence.state}
    >
      <header className="my-lightbox-topbar">
        <span className="my-lightbox-counter my-tabular">
          {safeIndex + 1} / {images.length}
        </span>
        <div className="my-lightbox-tools">
          <button
            type="button"
            className="my-lightbox-btn"
            aria-label="缩小"
            disabled={scale <= 1}
            onClick={() => setScale((s) => Math.max(1, Number((s - 0.5).toFixed(2))))}
          >
            <ZoomOut size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="my-lightbox-btn"
            aria-label="放大"
            disabled={scale >= 3}
            onClick={() => setScale((s) => Math.min(3, Number((s + 0.5).toFixed(2))))}
          >
            <ZoomIn size={18} aria-hidden="true" />
          </button>
          {scale > 1 ? (
            <button
              type="button"
              className="my-lightbox-btn"
              aria-label="重置缩放"
              onClick={() => setScale(1)}
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            className="my-lightbox-btn"
            aria-label="关闭预览"
            data-autofocus
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className="my-lightbox-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 2))}
      >
        {images.length > 1 ? (
          <button
            type="button"
            className="my-lightbox-nav my-lightbox-nav--prev"
            aria-label="上一张"
            disabled={safeIndex === 0}
            onClick={() => onIndexChange(safeIndex - 1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
        ) : null}

        <img
          src={current.src}
          alt={current.alt}
          draggable={false}
          className="my-lightbox-img"
          style={{ transform: `scale(${scale})` }}
        />

        {images.length > 1 ? (
          <button
            type="button"
            className="my-lightbox-nav my-lightbox-nav--next"
            aria-label="下一张"
            disabled={safeIndex === images.length - 1}
            onClick={() => onIndexChange(safeIndex + 1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {current.caption || current.alt ? (
        <footer className="my-lightbox-caption">
          <p>{current.caption ?? current.alt}</p>
        </footer>
      ) : null}
    </div>,
    document.body,
  );
}
