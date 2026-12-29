import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useOverlayPosition } from "../hooks/useOverlayPosition";
import { usePresence } from "../hooks/usePresence";
import { useViewportProfile } from "../hooks/useViewport";
import { Button } from "./Button";
import { Drawer } from "./Drawer";
import { FormField } from "./Input";

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function parseIsoDate(value?: string): { year: number; month: number; day: number } | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function addDays(iso: string, delta: number): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + delta));
  return formatIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

function todayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

function buildMonthRows(year: number, month: number): CalendarCell[][] {
  const firstDayOfWeek = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();

  const cells: CalendarCell[] = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
    const d = prevMonthDays - i;
    const prevM = month === 1 ? 12 : month - 1;
    const prevY = month === 1 ? year - 1 : year;
    cells.push({ iso: formatIsoDate(prevY, prevM, d), day: d, inCurrentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ iso: formatIsoDate(year, month, d), day: d, inCurrentMonth: true });
  }
  let nextDay = 1;
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const nextM = month === 12 ? 1 : month + 1;
    const nextY = month === 12 ? year + 1 : year;
    cells.push({ iso: formatIsoDate(nextY, nextM, nextDay), day: nextDay, inCurrentMonth: false });
    nextDay += 1;
  }

  const rows: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

function CalendarPanel({
  mode,
  selected,
  rangeStart,
  rangeEnd,
  minDate,
  maxDate,
  onSelectDate,
  onClear,
  allowClear,
}: {
  mode: "single" | "range";
  selected?: string;
  rangeStart?: string;
  rangeEnd?: string;
  minDate?: string;
  maxDate?: string;
  onSelectDate: (iso: string) => void;
  onClear?: () => void;
  allowClear?: boolean;
}) {
  const today = useMemo(() => todayIso(), []);
  const anchor = parseIsoDate(mode === "single" ? selected : rangeStart) ?? parseIsoDate(today)!;
  const [viewYear, setViewYear] = useState(anchor.year);
  const [viewMonth, setViewMonth] = useState(anchor.month);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const rows = useMemo(() => buildMonthRows(viewYear, viewMonth), [viewYear, viewMonth]);

  const isDisabled = (iso: string) => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(Date.UTC(viewYear, viewMonth - 1 + delta, 1));
    setViewYear(d.getUTCFullYear());
    setViewMonth(d.getUTCMonth() + 1);
  };

  const handleCellKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, iso: string) => {
    let delta = 0;
    if (event.key === "ArrowRight") delta = 1;
    else if (event.key === "ArrowLeft") delta = -1;
    else if (event.key === "ArrowDown") delta = 7;
    else if (event.key === "ArrowUp") delta = -7;
    else return;

    event.preventDefault();
    const targetIso = addDays(iso, delta);
    const parsed = parseIsoDate(targetIso);
    if (parsed && (parsed.year !== viewYear || parsed.month !== viewMonth)) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
    window.requestAnimationFrame(() => cellRefs.current.get(targetIso)?.focus());
  };

  const effectiveEnd =
    mode === "range" && rangeStart && !rangeEnd && hoverIso && hoverIso >= rangeStart
      ? hoverIso
      : rangeEnd;

  return (
    <div className="my-calendar">
      <div className="my-picker-nav">
        <Button variant="icon" size="sm" aria-label="上个月" onClick={() => shiftMonth(-1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <strong className="my-picker-nav-title my-tabular">
          {viewYear}年{viewMonth}月
        </strong>
        <Button variant="icon" size="sm" aria-label="下个月" onClick={() => shiftMonth(1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <div className="my-calendar-grid" role="grid" aria-label={`${viewYear}年${viewMonth}月日历`}>
        <div className="my-calendar-row my-calendar-weekdays" role="row">
          {WEEKDAYS.map((day) => (
            <span key={day} role="columnheader" className="my-calendar-weekday">
              {day}
            </span>
          ))}
        </div>

        {rows.map((row, rIdx) => (
          <div key={rIdx} className="my-calendar-row" role="row">
            {row.map((cell) => {
              const disabled = isDisabled(cell.iso);
              const isToday = cell.iso === today;
              const isSelected =
                mode === "single"
                  ? cell.iso === selected
                  : cell.iso === rangeStart || cell.iso === rangeEnd;
              const isInRange =
                mode === "range" &&
                Boolean(rangeStart && effectiveEnd && cell.iso > rangeStart && cell.iso < effectiveEnd);

              return (
                <div key={cell.iso} role="gridcell" aria-selected={isSelected}>
                  <button
                    ref={(node) => {
                      if (node) cellRefs.current.set(cell.iso, node);
                      else cellRefs.current.delete(cell.iso);
                    }}
                    type="button"
                    disabled={disabled}
                    aria-label={cell.iso}
                    className={[
                      "my-calendar-day",
                      "my-tabular",
                      !cell.inCurrentMonth ? "is-outside" : "",
                      isToday ? "is-today" : "",
                      isSelected ? "is-selected" : "",
                      isInRange ? "is-in-range" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onMouseEnter={() => {
                      if (mode === "range") setHoverIso(cell.iso);
                    }}
                    onClick={() => onSelectDate(cell.iso)}
                    onKeyDown={(event) => handleCellKeyDown(event, cell.iso)}
                  >
                    {cell.day}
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
          disabled={isDisabled(today)}
          onClick={() => onSelectDate(today)}
        >
          今天
        </Button>
        {allowClear && onClear ? (
          <Button variant="ghost" size="sm" onClick={onClear}>
            清除
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  allowClear?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  label,
  placeholder = "选择日期",
  minDate,
  maxDate,
  allowClear = false,
  disabled = false,
  required = false,
  error,
  helpText,
  id,
  className = "",
}: DatePickerProps) {
  const { isMobileShell } = useViewportProfile();
  const autoId = useId();
  const baseId = id ?? `my-date-${autoId}`;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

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
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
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

  const panel = (
    <CalendarPanel
      mode="single"
      selected={value}
      minDate={minDate}
      maxDate={maxDate}
      allowClear={allowClear && Boolean(value)}
      onSelectDate={(iso) => {
        onChange(iso);
        setOpen(false);
      }}
      onClear={() => {
        onChange("");
        setOpen(false);
      }}
    />
  );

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
        className={`my-picker-trigger my-tabular${!value ? " is-placeholder" : ""}${error ? " is-invalid" : ""}`}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
      >
        <span className="my-picker-trigger-text">{value || placeholder}</span>
        <span className="my-picker-trigger-right">
          {allowClear && value && !disabled ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label="清除日期"
              className="my-picker-clear"
              onClick={(event) => {
                event.stopPropagation();
                onChange("");
              }}
            >
              <X size={14} strokeWidth={2.1} aria-hidden="true" />
            </span>
          ) : null}
          <Calendar size={17} strokeWidth={1.7} className="my-picker-icon" aria-hidden="true" />
        </span>
      </button>

      {isMobileShell ? (
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title={label ?? "选择日期"}
          returnFocusRef={triggerRef}
        >
          {panel}
        </Drawer>
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label ?? "选择日期"}
            data-state={presence.state}
            className="my-popover my-calendar-popover"
            style={{
              top: pos.top,
              left: pos.left,
              visibility: pos.ready ? "visible" : "hidden",
            }}
          >
            {panel}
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

export interface DateRangeValue {
  startDate: string;
  endDate: string;
}

export interface DateRangePickerProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  label?: string;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  allowClear?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function DateRangePicker({
  value,
  onChange,
  label,
  placeholder = "选择起止日期",
  minDate,
  maxDate,
  allowClear = false,
  disabled = false,
  required = false,
  error,
  helpText,
  id,
  className = "",
}: DateRangePickerProps) {
  const { isMobileShell } = useViewportProfile();
  const autoId = useId();
  const baseId = id ?? `my-daterange-${autoId}`;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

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
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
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

  const handleSelectDate = (iso: string) => {
    if (!value.startDate || (value.startDate && value.endDate)) {
      onChange({ startDate: iso, endDate: "" });
      return;
    }
    if (iso < value.startDate) {
      onChange({ startDate: iso, endDate: value.startDate });
    } else {
      onChange({ startDate: value.startDate, endDate: iso });
    }
    setOpen(false);
  };

  const daySpan = useMemo(() => {
    const s = parseIsoDate(value.startDate);
    const e = parseIsoDate(value.endDate);
    if (!s || !e) return null;
    const diff =
      Math.round(
        (Date.UTC(e.year, e.month - 1, e.day) - Date.UTC(s.year, s.month - 1, s.day)) / 86_400_000,
      ) + 1;
    return diff > 0 ? diff : null;
  }, [value.startDate, value.endDate]);

  const display =
    value.startDate && value.endDate
      ? `${value.startDate} → ${value.endDate}${daySpan ? `（${daySpan}天）` : ""}`
      : value.startDate
        ? `${value.startDate} → 请选择结束日期`
        : "";

  const panel = (
    <div>
      <p className="my-calendar-hint">
        {!value.startDate || value.endDate ? "请选择出发日期" : "请选择返程日期"}
      </p>
      <CalendarPanel
        mode="range"
        rangeStart={value.startDate}
        rangeEnd={value.endDate}
        minDate={minDate}
        maxDate={maxDate}
        allowClear={allowClear && Boolean(value.startDate)}
        onSelectDate={handleSelectDate}
        onClear={() => {
          onChange({ startDate: "", endDate: "" });
          setOpen(false);
        }}
      />
    </div>
  );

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
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title={label ?? "选择起止日期"}
          returnFocusRef={triggerRef}
        >
          {panel}
        </Drawer>
      ) : presence.mounted && typeof document !== "undefined" ? (
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label ?? "选择起止日期"}
            data-state={presence.state}
            className="my-popover my-calendar-popover"
            style={{
              top: pos.top,
              left: pos.left,
              visibility: pos.ready ? "visible" : "hidden",
            }}
          >
            {panel}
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
