import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("hidden") && el.getAttribute("aria-hidden") !== "true",
  );
}

function isolateSiblings(root: HTMLElement): () => void {
  const overlay = root.closest<HTMLElement>("[data-my-overlay]");
  const host = overlay?.parentElement ?? root.parentElement;
  if (!host) return () => undefined;

  const siblings = Array.from(host.children).filter(
    (child) => child !== overlay && child !== root,
  ) as HTMLElement[];

  const previous = siblings.map((el) => ({
    el,
    hadInert: el.hasAttribute("inert"),
  }));

  siblings.forEach((el) => el.setAttribute("inert", ""));

  return () => {
    previous.forEach(({ el, hadInert }) => {
      if (!hadInert && el.getAttribute("aria-hidden") !== "true") {
        el.removeAttribute("inert");
      }
    });
  };
}

export type FocusReturnRef = {
  readonly current: HTMLElement | null;
};

export interface UseFocusTrapOptions {
  active?: boolean;
  onEscape?: () => void;
  returnFocusRef?: FocusReturnRef;
}

export function useFocusTrap<T extends HTMLElement>({
  active = true,
  onEscape,
  returnFocusRef,
}: UseFocusTrapOptions = {}): RefObject<T | null> {
  const rootRef = useRef<T>(null);
  const escapeRef = useRef(onEscape);
  escapeRef.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    if (!root) return;

    const launcher =
      returnFocusRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const releaseSiblings = isolateSiblings(root);
    const initialTarget =
      root.querySelector<HTMLElement>("[data-autofocus]") ??
      getFocusableElements(root)[0] ??
      root;

    const addedTabIndex =
      initialTarget === root && !root.hasAttribute("tabindex");
    if (addedTabIndex) root.setAttribute("tabindex", "-1");

    initialTarget.focus();

    const frame = window.requestAnimationFrame(() => {
      if (root.isConnected && !root.contains(document.activeElement)) {
        initialTarget.focus();
      }
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && escapeRef.current) {
        event.preventDefault();
        event.stopPropagation();
        escapeRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const items = getFocusableElements(root);
      if (items.length === 0) {
        event.preventDefault();
        root.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    root.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      root.removeEventListener("keydown", onKeyDown);
      releaseSiblings();
      if (addedTabIndex) root.removeAttribute("tabindex");
      window.setTimeout(() => {
        if (launcher && launcher.isConnected) {
          launcher.focus();
        }
      }, 0);
    };
  }, [active, returnFocusRef]);

  return rootRef;
}
