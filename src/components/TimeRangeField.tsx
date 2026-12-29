import { useId } from "react";
import { Chip, SegmentedControl, type SegmentedOption } from "./ChipSegmented";

export type TimeRangeMode = "UNSPECIFIED" | "START_ONLY" | "RANGE";

export interface TimeRangeValue {
  mode: TimeRangeMode;
  start?: string;
  end?: string;
}

const HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const MODE_OPTIONS: ReadonlyArray<SegmentedOption<TimeRangeMode>> = [
  { value: "UNSPECIFIED", label: "时间待定" },
  { value: "START_ONLY", label: "仅开始" },
  { value: "RANGE", label: "起止时段" },
];

const QUICK_SLOTS = [
  { label: "上午 09:00", start: "09:00", end: "11:30" },
  { label: "中午 12:00", start: "12:00", end: "13:30" },
  { label: "下午 14:00", start: "14:00", end: "17:00" },
  { label: "傍晚 18:30", start: "18:30", end: "20:30" },
] as const;

export function validateTimeRange(value: TimeRangeValue): string | undefined {
  if (value.mode === "UNSPECIFIED") return undefined;
  const start = value.start?.trim() ?? "";
  if (!HHMM_REGEX.test(start)) return "请填写有效的开始时间（HH:MM）";
  if (value.mode === "RANGE") {
    const end = value.end?.trim() ?? "";
    if (!HHMM_REGEX.test(end)) return "请填写有效的结束时间（HH:MM）";
    if (end <= start) return "结束时间须晚于开始时间";
  }
  return undefined;
}

export interface TimeRangeFieldProps {
  value: TimeRangeValue;
  onChange: (value: TimeRangeValue) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  showPresets?: boolean;
  id?: string;
  className?: string;
}

export function TimeRangeField({
  value,
  onChange,
  label = "时间安排",
  error,
  disabled = false,
  showPresets = true,
  id,
  className = "",
}: TimeRangeFieldProps) {
  const autoId = useId();
  const baseId = id ?? `my-time-${autoId}`;
  const startId = `${baseId}-start`;
  const endId = `${baseId}-end`;
  const errorId = `${baseId}-error`;

  const inlineRangeError =
    value.mode === "RANGE" &&
    value.start &&
    value.end &&
    HHMM_REGEX.test(value.start) &&
    HHMM_REGEX.test(value.end) &&
    value.end <= value.start
      ? "结束时间须晚于开始时间"
      : undefined;

  const displayedError = error ?? inlineRangeError;

  const handleMode = (nextMode: TimeRangeMode) => {
    if (nextMode === "UNSPECIFIED") onChange({ mode: "UNSPECIFIED" });
    else if (nextMode === "START_ONLY") onChange({ mode: "START_ONLY", start: value.start ?? "09:00" });
    else onChange({ mode: "RANGE", start: value.start ?? "09:00", end: value.end ?? "11:30" });
  };

  return (
    <fieldset
      id={baseId}
      disabled={disabled}
      aria-invalid={Boolean(displayedError) || undefined}
      aria-describedby={displayedError ? errorId : undefined}
      className={`my-time-field${className ? ` ${className}` : ""}`}
    >
      <legend className="my-field-label">{label}</legend>

      <SegmentedControl<TimeRangeMode>
        options={MODE_OPTIONS}
        value={value.mode}
        onChange={handleMode}
        fullWidth
        disabled={disabled}
        ariaLabel="时间精度"
      />

      {value.mode === "UNSPECIFIED" ? (
        <p className="my-field-help">暂不确定具体时刻，可先保留为时间待定。</p>
      ) : (
        <>
          {showPresets ? (
            <div className="my-time-presets" role="group" aria-label="快捷时段">
              {QUICK_SLOTS.map((slot) => {
                const isSelected =
                  value.start === slot.start && (value.mode === "START_ONLY" || value.end === slot.end);
                return (
                  <Chip
                    key={slot.label}
                    size="sm"
                    tone="tinted"
                    selected={isSelected}
                    disabled={disabled}
                    onClick={() =>
                      onChange(
                        value.mode === "START_ONLY"
                          ? { mode: "START_ONLY", start: slot.start }
                          : { mode: "RANGE", start: slot.start, end: slot.end },
                      )
                    }
                  >
                    {slot.label}
                  </Chip>
                );
              })}
            </div>
          ) : null}

          <div className={`my-time-inputs${value.mode === "START_ONLY" ? " is-single" : ""}`}>
            <label htmlFor={startId} className="my-time-input-label">
              <span>开始时间</span>
              <input
                id={startId}
                type="time"
                className={`my-time-input my-tabular${displayedError ? " is-invalid" : ""}`}
                value={value.start ?? ""}
                disabled={disabled}
                onChange={(event) =>
                  onChange(
                    value.mode === "START_ONLY"
                      ? { mode: "START_ONLY", start: event.target.value }
                      : { mode: "RANGE", start: event.target.value, end: value.end ?? "" },
                  )
                }
              />
            </label>

            {value.mode === "RANGE" ? (
              <label htmlFor={endId} className="my-time-input-label">
                <span>结束时间</span>
                <input
                  id={endId}
                  type="time"
                  min={value.start || undefined}
                  className={`my-time-input my-tabular${displayedError ? " is-invalid" : ""}`}
                  value={value.end ?? ""}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange({
                      mode: "RANGE",
                      start: value.start ?? "",
                      end: event.target.value,
                    })
                  }
                />
              </label>
            ) : null}
          </div>
        </>
      )}

      {displayedError ? (
        <p id={errorId} className="my-field-error" role="alert">
          {displayedError}
        </p>
      ) : null}
    </fieldset>
  );
}
