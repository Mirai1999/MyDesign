import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useOverlayPosition } from "../hooks/useOverlayPosition";
import { usePresence } from "../hooks/usePresence";
import { useViewportProfile } from "../hooks/useViewport";
import { Button } from "./Button";
import { Chip } from "./ChipSegmented";
import { Drawer } from "./Drawer";
import { FormField } from "./Input";

const MONTH_ROWS = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
] as const;

export function formatMonthString(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function formatMonthDisplay(value?: string): string {
  const m = value ? /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value.trim()) : null;
  return m ? `${m[1]}年${Number(m[2])}月` : "";
}

export interface MonthPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  minMonth?: string;
  maxMonth?: string;
  allowClear?: boolean;
  disabled?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function MonthPicker({
  value,
  onChange,
  label,
  placeholder = "选择月份",
  minMonth,
  maxMonth,
  allowClear = false,
  disabled = false,
  error,
  helpText,
  id,
  className = "",
}: MonthPickerProps) {
  const { isMobileShell } = useViewportProfile();
  const autoId = useId();
  const baseId = id ?? `my-month-${autoId}`;
  const now = useMemo(() => new Date(), []);
  const currentMonth = formatMonthString(now.getFullYear(), now.getMonth() + 1);
  const parsedYear = value && /^\d{4}-/.test(value) ? Number(value.slice(0, 4)) : now.getFullYear();

  const [open, setOpen] = useState(false);
  const [displayYear, setDisplayYear] = useState(parsedYear);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (value && /^\d{4}-/.test(value)) setDisplayYear(Number(value.slice(0, 4)));
  }, [value]);

  const desktopOpen = open && !isMobileShell;
  const presence = usePresence(desktopOpen, 140);
  const pos = useOverlayPosition({
    open: presence.mounted,
    anchorRef: triggerRef,
    floatingRef: popoverRef,
    placement: "bottom",
    align: "start",
    gap: 6,
  });

  useEffect(() => {
    if (!desktopOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const t = event.target as Node | null;
      if (!t || popoverRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [desktopOpen]);

  const isMonthDisabled = (m: string) =>
    Boolean((minMonth && m < minMonth) || (maxMonth && m > maxMonth));

  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (event.key === "ArrowRight") next = (idx + 1) % 12;
    else if (event.key === "ArrowLeft") next = (idx + 11) % 12;
    else if (event.key === "ArrowDown") next = (idx + 4) % 12;
    else if (event.key === "ArrowUp") next = (idx + 8) % 12;
    else return;
    event.preventDefault();
    cellRefs.current[next]?.focus();
  };

  const grid = (
    <div>
      <div className="my-picker-nav">
        <Button variant="icon" size="sm" aria-label="上一年" onClick={() => setDisplayYear((y) => y - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <strong className="my-picker-nav-title my-tabular">{displayYear}年</strong>
        <Button variant="icon" size="sm" aria-label="下一年" onClick={() => setDisplayYear((y) => y + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <div className="my-month-grid" role="grid" aria-label={`${displayYear}年月份`}>
        {MONTH_ROWS.map((row, rIdx) => (
          <div key={rIdx} role="row" className="my-month-row">
            {row.map((month) => {
              const idx = month - 1;
              const monthVal = formatMonthString(displayYear, month);
              const selected = monthVal === value;
              const current = monthVal === currentMonth;
              return (
                <div key={monthVal} role="gridcell" aria-selected={selected}>
                  <button
                    ref={(node) => {
                      cellRefs.current[idx] = node;
                    }}
                    type="button"
                    disabled={isMonthDisabled(monthVal)}
                    aria-label={`${displayYear}年${month}月`}
                    className={`my-picker-cell my-tabular${selected ? " is-selected" : ""}${current ? " is-current" : ""}`}
                    onClick={() => {
                      onChange(monthVal);
                      setOpen(false);
                    }}
                    onKeyDown={(event) => onGridKeyDown(event, idx)}
                  >
                    {month}月
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="my-picker-footer">
        <Button
          variant="ghost"
          size="sm"
          disabled={isMonthDisabled(currentMonth)}
          onClick={() => {
            onChange(currentMonth);
            setOpen(false);
          }}
        >
          本月
        </Button>
        {allowClear && value ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            清除
          </Button>
        ) : null}
      </div>
    </div>
  );

  const display = formatMonthDisplay(value);

  const trigger = (
    <div className={`my-select-trigger-wrap${className ? ` ${className}` : ""}`}>
      <button
        ref={triggerRef}
        id={baseId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={Boolean(error) || undefined}
        className={`my-picker-trigger my-tabular${!display ? " is-placeholder" : ""}${error ? " is-invalid" : ""}`}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
      >
        <span className="my-picker-trigger-text">{display || placeholder}</span>
        <Calendar size={17} strokeWidth={1.7} className="my-picker-icon" aria-hidden="true" />
      </button>

      {isMobileShell ? (
        <Drawer open={open} onClose={() => setOpen(false)} title={label ?? "选择月份"} returnFocusRef={triggerRef}>
          {grid}
        </Drawer>
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label ?? "选择月份"}
            data-state={presence.state}
            className="my-popover my-picker-popover"
            style={{
              top: pos.top,
              left: pos.left,
              visibility: pos.ready ? "visible" : "hidden",
            }}
          >
            {grid}
          </div>,
          document.body,
        )
      ) : null}
    </div>
  );

  if (!label && !helpText && !error) return trigger;

  return (
    <FormField label={label} htmlFor={baseId} helpText={helpText} error={error}>
      {trigger}
    </FormField>
  );
}

export interface YearPickerProps {
  value: number | undefined;
  onChange: (year: number) => void;
  minYear?: number;
  maxYear?: number;
  quickYears?: ReadonlyArray<number>;
  label?: string;
  allowAll?: boolean;
  allLabel?: string;
  onSelectAll?: () => void;
  disabled?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function YearPicker({
  value,
  onChange,
  minYear,
  maxYear,
  quickYears,
  label,
  allowAll = false,
  allLabel = "全部年份",
  onSelectAll,
  disabled = false,
  error,
  helpText,
  id,
  className = "",
}: YearPickerProps) {
  const { isMobileShell } = useViewportProfile();
  const autoId = useId();
  const baseId = id ?? `my-year-${autoId}`;
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const min = minYear ?? currentYear - 30;
  const max = maxYear ?? currentYear + 5;

  const [open, setOpen] = useState(false);
  const [pageStart, setPageStart] = useState(() => Math.floor(((value ?? currentYear) - 1) / 12) * 12 + 1);
  const moreRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const resolvedQuickYears = useMemo(() => {
    const base = quickYears ? [...quickYears] : [currentYear, currentYear - 1, currentYear - 2];
    if (value !== undefined && !base.includes(value)) base.push(value);
    return Array.from(new Set(base.filter((y) => y >= min && y <= max))).sort((a, b) => b - a);
  }, [quickYears, currentYear, value, min, max]);

  const desktopOpen = open && !isMobileShell;
  const presence = usePresence(desktopOpen, 140);
  const pos = useOverlayPosition({
    open: presence.mounted,
    anchorRef: moreRef,
    floatingRef: popoverRef,
    placement: "bottom",
    align: "start",
    gap: 6,
  });

  useEffect(() => {
    if (!desktopOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const t = event.target as Node | null;
      if (!t || popoverRef.current?.contains(t) || moreRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        moreRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [desktopOpen]);

  const years = Array.from({ length: 12 }, (_, idx) => pageStart + idx);
  const yearRows = [years.slice(0, 3), years.slice(3, 6), years.slice(6, 9), years.slice(9, 12)];

  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (event.key === "ArrowRight") next = (idx + 1) % 12;
    else if (event.key === "ArrowLeft") next = (idx + 11) % 12;
    else if (event.key === "ArrowDown") next = (idx + 3) % 12;
    else if (event.key === "ArrowUp") next = (idx + 9) % 12;
    else return;
    event.preventDefault();
    cellRefs.current[next]?.focus();
  };

  const grid = (
    <div>
      <div className="my-picker-nav">
        <Button
          variant="icon"
          size="sm"
          aria-label="更早年份"
          disabled={pageStart <= min}
          onClick={() => setPageStart((p) => p - 12)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <strong className="my-picker-nav-title my-tabular">
          {pageStart}–{pageStart + 11}
        </strong>
        <Button
          variant="icon"
          size="sm"
          aria-label="更晚年份"
          disabled={pageStart + 11 >= max}
          onClick={() => setPageStart((p) => p + 12)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <div className="my-year-grid" role="grid" aria-label={`${pageStart}至${pageStart + 11}年`}>
        {yearRows.map((row, rIdx) => (
          <div key={rIdx} role="row" className="my-year-row">
            {row.map((year, cIdx) => {
              const idx = rIdx * 3 + cIdx;
              const selected = year === value;
              return (
                <div key={year} role="gridcell" aria-selected={selected}>
                  <button
                    ref={(node) => {
                      cellRefs.current[idx] = node;
                    }}
                    type="button"
                    disabled={year < min || year > max}
                    aria-label={`${year}年`}
                    className={`my-picker-cell my-tabular${selected ? " is-selected" : ""}${year === currentYear ? " is-current" : ""}`}
                    onClick={() => {
                      onChange(year);
                      setOpen(false);
                    }}
                    onKeyDown={(event) => onGridKeyDown(event, idx)}
                  >
                    {year}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="my-picker-footer">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onChange(currentYear);
            setOpen(false);
          }}
        >
          今年 ({currentYear})
        </Button>
      </div>
    </div>
  );

  const row = (
    <div id={baseId} role="group" aria-label={label ?? "选择年份"} className={`my-year-chip-row${className ? ` ${className}` : ""}`}>
      {allowAll ? (
        <Chip size="sm" selected={value === undefined} disabled={disabled} onClick={() => onSelectAll?.()}>
          {allLabel}
        </Chip>
      ) : null}
      {resolvedQuickYears.map((y) => (
        <Chip key={y} size="sm" selected={value === y} disabled={disabled} onClick={() => onChange(y)}>
          {y}年
        </Chip>
      ))}
      <Button
        ref={moreRef}
        variant="secondary"
        size="sm"
        disabled={disabled}
        icon={<Calendar size={14} />}
        suffixIcon={<ChevronDown size={14} />}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        更多年份
      </Button>

      {isMobileShell ? (
        <Drawer open={open} onClose={() => setOpen(false)} title={label ?? "选择年份"} returnFocusRef={moreRef}>
          {grid}
        </Drawer>
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label ?? "选择年份"}
            data-state={presence.state}
            className="my-popover my-picker-popover"
            style={{
              top: pos.top,
              left: pos.left,
              visibility: pos.ready ? "visible" : "hidden",
            }}
          >
            {grid}
          </div>,
          document.body,
        )
      ) : null}
    </div>
  );

  if (!label && !helpText && !error) return row;

  return (
    <FormField label={label} helpText={helpText} error={error}>
      {row}
    </FormField>
  );
}
