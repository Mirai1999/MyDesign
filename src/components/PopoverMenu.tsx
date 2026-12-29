import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { useOverlayPosition } from "../hooks/useOverlayPosition";
import { usePresence } from "../hooks/usePresence";
import { useViewportProfile } from "../hooks/useViewport";
import { ActionSheet, type ActionSheetItem } from "./ActionSheet";
import { Button } from "./Button";

export type PopoverMenuItem = ActionSheetItem;

export interface PopoverMenuTriggerProps {
  open: boolean;
  toggle: () => void;
  ariaProps: {
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    "aria-controls"?: string;
  };
}

export interface PopoverMenuProps {
  trigger: ReactNode | ((props: PopoverMenuTriggerProps) => ReactNode);
  items: ReadonlyArray<PopoverMenuItem>;
  title?: string;
  align?: "start" | "end";
  cancelLabel?: string;
  menuLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function PopoverMenu({
  trigger,
  items,
  title,
  align = "end",
  cancelLabel = "取消",
  menuLabel,
  disabled = false,
  className = "",
}: PopoverMenuProps) {
  const { isMobileShell } = useViewportProfile();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const resolvedLabel = menuLabel ?? title ?? "更多操作";

  const desktopOpen = open && !isMobileShell;
  const presence = usePresence(desktopOpen, 140);
  const pos = useOverlayPosition({
    open: presence.mounted,
    anchorRef,
    floatingRef: menuRef,
    placement: "bottom",
    align,
    gap: 6,
  });

  const captureFocusTarget = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    triggerElRef.current =
      anchor.querySelector<HTMLElement>("button, [tabindex]:not([tabindex='-1'])") ??
      (anchor.firstElementChild as HTMLElement | null);
  }, []);

  const toggle = useCallback(() => {
    if (disabled) return;
    captureFocusTarget();
    setOpen((prev) => !prev);
  }, [captureFocusTarget, disabled]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const restoreFocus = useCallback(() => {
    window.setTimeout(() => triggerElRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!desktopOpen) return;
    const firstEnabled = items.findIndex((item) => !item.disabled);
    if (firstEnabled >= 0) {
      window.requestAnimationFrame(() => itemRefs.current[firstEnabled]?.focus());
    }
  }, [desktopOpen, items]);

  useEffect(() => {
    if (!desktopOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (menuRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [desktopOpen, close]);

  const moveFocus = (startIndex: number, step: 1 | -1) => {
    for (let offset = 1; offset <= items.length; offset += 1) {
      const candidate = (startIndex + step * offset + items.length) % items.length;
      if (!items[candidate].disabled) {
        itemRefs.current[candidate]?.focus();
        return;
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      restoreFocus();
      return;
    }
    if (event.key === "Tab") {
      close();
      return;
    }

    const activeIndex = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(activeIndex < 0 ? -1 : activeIndex, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(activeIndex < 0 ? 0 : activeIndex, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = items.findIndex((item) => !item.disabled);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i].disabled) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const ariaProps: PopoverMenuTriggerProps["ariaProps"] = {
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": desktopOpen ? menuId : undefined,
  };

  return (
    <>
      <span ref={anchorRef} className="my-popover-anchor">
        {typeof trigger === "function" ? (
          trigger({ open, toggle, ariaProps })
        ) : (
          <Button variant="secondary" disabled={disabled} onClick={toggle} {...ariaProps}>
            {trigger}
          </Button>
        )}
      </span>

      {isMobileShell ? (
        <ActionSheet
          open={open}
          onClose={close}
          title={title}
          items={items}
          cancelLabel={cancelLabel}
          menuLabel={resolvedLabel}
          returnFocusRef={triggerElRef}
        />
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={resolvedLabel}
            data-state={presence.state}
            className={`my-popover${className ? ` ${className}` : ""}`}
            style={{
              top: pos.top,
              left: pos.left,
              visibility: pos.ready ? "visible" : "hidden",
            }}
            onKeyDown={handleKeyDown}
          >
            {title ? <div className="my-popover-title">{title}</div> : null}
            {items.map((item, index) => (
              <div key={item.id}>
                {item.dividerBefore ? <div className="my-menu-divider" role="separator" /> : null}
                <button
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  className={`my-popover-item${item.danger ? " is-danger" : ""}${item.checked ? " is-checked" : ""}`}
                  onClick={() => {
                    if (item.disabled) return;
                    close();
                    item.onSelect();
                  }}
                >
                  {item.icon ? (
                    <span className="my-popover-item-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="my-popover-item-label">{item.label}</span>
                  {item.checked ? (
                    <Check size={15} strokeWidth={2.2} className="my-menu-check" aria-hidden="true" />
                  ) : null}
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )
      ) : null}
    </>
  );
}
