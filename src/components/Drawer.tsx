import { useId, useRef, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, X } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { usePresence } from "../hooks/usePresence";
import { useScrollLock } from "../hooks/useScrollLock";
import { useSwipeDismiss } from "../hooks/useSwipeDismiss";
import { useViewportProfile } from "../hooks/useViewport";
import { Button } from "./Button";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  swipeToDismiss?: boolean;
  headerActions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  width?: number;
  returnFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  bodyClassName?: string;
  id?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  onBack,
  backLabel = "返回",
  closeLabel = "关闭",
  closeOnBackdrop = true,
  closeOnEsc = true,
  swipeToDismiss = true,
  headerActions,
  footer,
  children,
  width = 460,
  returnFocusRef,
  className = "",
  bodyClassName = "",
  id,
}: DrawerProps) {
  const { shellMode } = useViewportProfile();
  const isSheet = shellMode === "mobile";
  const isCompactLandscape = shellMode === "compact-landscape";
  const isRightDrawer = !isSheet && !isCompactLandscape;

  const presence = usePresence(open, 200);
  const autoId = useId();
  const baseId = id ?? `my-drawer-${autoId}`;
  const titleId = `${baseId}-title`;
  const subtitleId = `${baseId}-subtitle`;
  const mouseDownOnBackdrop = useRef(false);

  const drawerRef = useFocusTrap<HTMLElement>({
    active: open,
    onEscape: closeOnEsc ? onClose : undefined,
    returnFocusRef,
  });
  useScrollLock(open);

  const swipe = useSwipeDismiss({
    enabled: open && isSheet && swipeToDismiss,
    onDismiss: onClose,
  });

  if (!presence.mounted || typeof document === "undefined") return null;

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    mouseDownOnBackdrop.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (
      closeOnBackdrop &&
      mouseDownOnBackdrop.current &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
    mouseDownOnBackdrop.current = false;
  };

  const surfaceStyle: CSSProperties = {
    ...(isRightDrawer ? ({ "--my-drawer-width": `${width}px` } as CSSProperties) : {}),
    ...(isSheet ? swipe.surfaceStyle : {}),
  };

  const backdropModifier = isSheet
    ? "my-overlay-backdrop--sheet"
    : isCompactLandscape
      ? "my-overlay-backdrop--dialog"
      : "my-overlay-backdrop--drawer";

  const surfaceClass = isSheet
    ? "my-sheet-surface"
    : isCompactLandscape
      ? "my-drawer-surface--landscape"
      : "my-drawer-surface";

  return createPortal(
    <div
      className={`my-overlay-backdrop ${backdropModifier}`}
      data-my-overlay
      data-state={presence.state}
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <section
        ref={drawerRef}
        id={baseId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        data-state={presence.state}
        style={surfaceStyle}
        className={`${surfaceClass}${className ? ` ${className}` : ""}`}
      >
        {isSheet ? (
          <div
            className="my-sheet-handle-bar"
            role="presentation"
            title="下拉关闭"
            {...swipe.handleProps}
          >
            <span className="my-sheet-handle" />
          </div>
        ) : null}

        <header className={`my-drawer-header${onBack ? " has-back" : ""}`}>
          {onBack ? (
            <Button variant="icon" size="md" aria-label={backLabel} onClick={onBack}>
              <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
            </Button>
          ) : null}

          <div className="my-drawer-heading">
            <h2 id={titleId} className="my-drawer-title">
              {title}
            </h2>
            {subtitle ? (
              <p id={subtitleId} className="my-drawer-subtitle">
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="my-drawer-header-actions">
            {headerActions}
            <Button variant="icon" size="md" aria-label={closeLabel} onClick={onClose}>
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </Button>
          </div>
        </header>

        <div className={`my-drawer-body${bodyClassName ? ` ${bodyClassName}` : ""}`}>
          {children}
        </div>

        {footer ? <footer className="my-drawer-footer">{footer}</footer> : null}
      </section>
    </div>,
    document.body,
  );
}
