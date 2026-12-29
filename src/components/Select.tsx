import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useOverlayPosition } from "../hooks/useOverlayPosition";
import { usePresence } from "../hooks/usePresence";
import { useViewportProfile } from "../hooks/useViewport";
import { Drawer } from "./Drawer";
import { FormField } from "./Input";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps<T extends string = string> {
  options: ReadonlyArray<SelectOption<T>>;
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  label?: string;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function Select<T extends string = string>({
  options,
  value,
  onChange,
  label,
  placeholder = "请选择",
  searchable = false,
  searchPlaceholder = "搜索选项…",
  emptyText = "无匹配选项",
  clearable = false,
  disabled = false,
  required = false,
  error,
  helpText,
  id,
  className = "",
}: SelectProps<T>) {
  const { isMobileShell } = useViewportProfile();
  const autoId = useId();
  const baseId = id ?? `my-select-${autoId}`;
  const listboxId = `${baseId}-listbox`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const desktopOpen = open && !isMobileShell;
  const presence = usePresence(desktopOpen, 140);
  const pos = useOverlayPosition({
    open: presence.mounted,
    anchorRef: triggerRef,
    floatingRef: popoverRef,
    placement: "bottom",
    align: "start",
    gap: 6,
    matchAnchorWidth: true,
  });

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q)),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const idx = filtered.findIndex((opt) => opt.value === value && !opt.disabled);
    const firstEnabled = filtered.findIndex((opt) => !opt.disabled);
    setActiveIndex(idx >= 0 ? idx : Math.max(0, firstEnabled));
    if (searchable && !isMobileShell) {
      window.requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open, searchable, isMobileShell]);

  useEffect(() => {
    if (!desktopOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [desktopOpen]);

  const choose = (opt: SelectOption<T>) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  };

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      for (let i = 1; i <= filtered.length; i += 1) {
        const next = (activeIndex + i) % filtered.length;
        if (!filtered[next]?.disabled) {
          setActiveIndex(next);
          break;
        }
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      for (let i = 1; i <= filtered.length; i += 1) {
        const next = (activeIndex - i + filtered.length) % filtered.length;
        if (!filtered[next]?.disabled) {
          setActiveIndex(next);
          break;
        }
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filtered[activeIndex];
      if (target && !target.disabled) choose(target);
    }
  };

  const optionList = (
    <div className="my-select-panel-inner" onKeyDown={handleKeyDown}>
      {searchable ? (
        <div className="my-select-search">
          <Search size={15} strokeWidth={1.8} className="my-select-search-icon" aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            className="my-select-search-input"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
          />
        </div>
      ) : null}

      <div id={listboxId} role="listbox" aria-label={label ?? placeholder} className="my-select-list">
        {filtered.length > 0 ? (
          filtered.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === activeIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                className={`my-select-option${isSelected ? " is-selected" : ""}${isHighlighted ? " is-highlighted" : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => choose(opt)}
              >
                {opt.icon ? (
                  <span className="my-select-option-icon" aria-hidden="true">
                    {opt.icon}
                  </span>
                ) : null}
                <span className="my-select-option-copy">
                  <span className="my-select-option-label">{opt.label}</span>
                  {opt.description ? (
                    <small className="my-select-option-desc">{opt.description}</small>
                  ) : null}
                </span>
                {isSelected ? (
                  <Check size={16} strokeWidth={2.2} className="my-menu-check" aria-hidden="true" />
                ) : null}
              </button>
            );
          })
        ) : (
          <p className="my-select-empty">{emptyText}</p>
        )}
      </div>
    </div>
  );

  const canClear = clearable && !disabled && selectedOption !== undefined;

  const trigger = (
    <div className={`my-select-trigger-wrap${className ? ` ${className}` : ""}`}>
      <button
        ref={triggerRef}
        id={baseId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-invalid={Boolean(error) || undefined}
        disabled={disabled}
        className={`my-picker-trigger${!selectedOption ? " is-placeholder" : ""}${error ? " is-invalid" : ""}`}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="my-picker-trigger-text">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="my-picker-trigger-right">
          {canClear ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label="清除选择"
              className="my-picker-clear"
              onClick={(event) => {
                event.stopPropagation();
                onChange(undefined);
              }}
            >
              <X size={14} strokeWidth={2.1} aria-hidden="true" />
            </span>
          ) : null}
          <ChevronDown
            size={17}
            strokeWidth={1.8}
            className={`my-picker-chevron${open ? " is-open" : ""}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {isMobileShell ? (
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title={label ?? placeholder}
          returnFocusRef={triggerRef}
          bodyClassName="my-select-drawer-body"
        >
          {optionList}
        </Drawer>
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={popoverRef}
            data-state={presence.state}
            className="my-popover my-select-popover"
            style={{
              top: pos.top,
              left: pos.left,
              minWidth: pos.minWidth,
              visibility: pos.ready ? "visible" : "hidden",
            }}
          >
            {optionList}
          </div>,
          document.body,
        )
      ) : null}
    </div>
  );

  if (!label && !helpText && !error) return trigger;

  return (
    <FormField label={label} htmlFor={baseId} required={required} helpText={helpText} error={error}>
      {trigger}
    </FormField>
  );
}
