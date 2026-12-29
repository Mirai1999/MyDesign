import { useId, useRef, type MouseEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { usePresence } from "../hooks/usePresence";
import { useScrollLock } from "../hooks/useScrollLock";
import { useSwipeDismiss } from "../hooks/useSwipeDismiss";
import { Button } from "./Button";

export interface ActionSheetItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  checked?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  items: ReadonlyArray<ActionSheetItem>;
  cancelLabel?: string;
  menuLabel?: string;
  closeOnBackdrop?: boolean;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function ActionSheet({
  open,
  onClose,
  title,
  description,
  items,
  cancelLabel = "取消",
  menuLabel = "操作列表",
  closeOnBackdrop = true,
  returnFocusRef,
}: ActionSheetProps) {
  const presence = usePresence(open, 200);
  const titleId = useId();
  const mouseDownOnBackdrop = useRef(false);

  const sheetRef = useFocusTrap<HTMLElement>({
    active: open,
    onEscape: onClose,
    returnFocusRef,
  });
  useScrollLock(open);

  const swipe = useSwipeDismiss({
    enabled: open,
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

  return createPortal(
    <div
      className="my-overlay-backdrop my-overlay-backdrop--sheet"
      data-my-overlay
      data-state={presence.state}
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <section
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : menuLabel}
        data-state={presence.state}
        style={swipe.surfaceStyle}
        className="my-sheet-surface"
      >
        <div
          className="my-sheet-handle-bar"
          role="presentation"
          title="下拉关闭"
          {...swipe.handleProps}
        >
          <span className="my-sheet-handle" />
        </div>

        {title || description ? (
          <div className="my-action-sheet-header">
            {title ? (
              <div id={titleId} className="my-action-sheet-title">
                {title}
              </div>
            ) : null}
            {description ? (
              <p className="my-action-sheet-desc">{description}</p>
            ) : null}
          </div>
        ) : null}

        <div className="my-action-sheet-list" role="menu" aria-label={menuLabel}>
          {items.map((item) => (
            <div key={item.id}>
              {item.dividerBefore ? <div className="my-menu-divider" role="separator" /> : null}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={`my-action-sheet-item${item.danger ? " is-danger" : ""}${item.checked ? " is-checked" : ""}`}
                onClick={() => {
                  if (item.disabled) return;
                  onClose();
                  item.onSelect();
                }}
              >
                {item.icon ? (
                  <span className="my-popover-item-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="my-action-sheet-item-copy">
                  <span>{item.label}</span>
                  {item.description ? <small>{item.description}</small> : null}
                </span>
                {item.checked ? (
                  <Check size={16} strokeWidth={2.2} className="my-menu-check" aria-hidden="true" />
                ) : null}
              </button>
            </div>
          ))}
        </div>

        <div className="my-action-sheet-cancel-wrap">
          <Button variant="secondary" block onClick={onClose}>
            {cancelLabel}
          </Button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
