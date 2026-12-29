import { useEffect, useId, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { Chip } from "./ChipSegmented";
import { FormField } from "./Input";

export interface StepperProps {
  label?: string;
  value: number | undefined;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  editable?: boolean;
  presets?: ReadonlyArray<number>;
  onChange: (value: number) => void;
  disabled?: boolean;
  error?: string;
  helpText?: string;
  id?: string;
  className?: string;
}

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  editable = true,
  presets,
  onChange,
  disabled = false,
  error,
  helpText,
  id,
  className = "",
}: StepperProps) {
  const autoId = useId();
  const baseId = id ?? `my-stepper-${autoId}`;
  const valueRef = useRef(value);
  valueRef.current = value;

  const holdTimer = useRef<number | null>(null);
  const repeatTimer = useRef<number | null>(null);

  const stopHold = () => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (repeatTimer.current !== null) {
      window.clearInterval(repeatTimer.current);
      repeatTimer.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  const stepBy = (delta: number) => {
    const current = valueRef.current;
    if (current === undefined) {
      onChange(delta > 0 ? min : max);
      return;
    }
    onChange(clamp(current + delta));
  };

  const startHold = (delta: number) => {
    if (disabled) return;
    stopHold();
    holdTimer.current = window.setTimeout(() => {
      repeatTimer.current = window.setInterval(() => {
        stepBy(delta);
      }, 95);
    }, 360);
  };

  const canDec = !disabled && value !== undefined && value > min;
  const canInc = !disabled && (value === undefined || value < max);

  const body = (
    <div className={`my-stepper-wrap${className ? ` ${className}` : ""}`}>
      <div
        id={baseId}
        role="group"
        aria-label={label ?? "步进器"}
        className={`my-stepper-control${error ? " is-invalid" : ""}`}
      >
        <button
          type="button"
          className="my-stepper-btn"
          aria-label={`减少${label ?? "数值"}`}
          disabled={!canDec}
          onClick={() => stepBy(-step)}
          onPointerDown={() => startHold(-step)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
        >
          <Minus size={16} strokeWidth={1.9} aria-hidden="true" />
        </button>

        <div className="my-stepper-mid">
          {editable ? (
            <input
              type="text"
              inputMode="numeric"
              aria-label={label ?? "数值"}
              disabled={disabled}
              className="my-stepper-input my-tabular"
              value={value === undefined ? "" : String(value)}
              placeholder="—"
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d-]/g, "");
                if (digits === "") return;
                const parsed = Number.parseInt(digits, 10);
                if (Number.isFinite(parsed)) onChange(clamp(parsed));
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  stepBy(step);
                } else if (event.key === "ArrowDown") {
                  event.preventDefault();
                  stepBy(-step);
                }
              }}
            />
          ) : (
            <output aria-live="polite" className="my-stepper-output my-tabular">
              {value === undefined ? "未选择" : value}
            </output>
          )}
          {unit && value !== undefined ? <span className="my-stepper-unit">{unit}</span> : null}
        </div>

        <button
          type="button"
          className="my-stepper-btn"
          aria-label={`增加${label ?? "数值"}`}
          disabled={!canInc}
          onClick={() => stepBy(step)}
          onPointerDown={() => startHold(step)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
        >
          <Plus size={16} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>

      {presets && presets.length > 0 ? (
        <div className="my-stepper-presets" role="group" aria-label={`常用${label ?? "预设"}`}>
          {presets.map((preset) => (
            <Chip
              key={preset}
              size="sm"
              selected={value === preset}
              disabled={disabled || preset < min || preset > max}
              onClick={() => onChange(preset)}
            >
              {unit ? `${preset} ${unit}` : `${preset}`}
            </Chip>
          ))}
        </div>
      ) : null}
    </div>
  );

  if (!label && !helpText && !error) return body;

  return (
    <FormField label={label} helpText={helpText} error={error}>
      {body}
    </FormField>
  );
}

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label?: string;
  error?: string;
  helpText?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  label,
  error,
  helpText,
  disabled = false,
  id,
  className = "",
}: OtpInputProps) {
  const autoId = useId();
  const baseId = id ?? `my-otp-${autoId}`;
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateAt = (nextChars: string[]) => {
    const joined = nextChars.join("").slice(0, length);
    onChange(joined);
    if (joined.length === length) {
      onComplete?.(joined);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    refs.current[focusIdx]?.focus();
    if (pasted.length === length) onComplete?.(pasted);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (event.key === "Backspace") {
      if (chars[idx]) {
        const next = [...chars];
        next[idx] = "";
        updateAt(next);
      } else if (idx > 0) {
        const next = [...chars];
        next[idx - 1] = "";
        updateAt(next);
        refs.current[idx - 1]?.focus();
      }
      event.preventDefault();
    } else if (event.key === "ArrowLeft" && idx > 0) {
      event.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (event.key === "ArrowRight" && idx < length - 1) {
      event.preventDefault();
      refs.current[idx + 1]?.focus();
    }
  };

  const boxes = (
    <div
      id={baseId}
      role="group"
      aria-label={label ?? "验证码"}
      className={`my-otp-group${error ? " is-invalid" : ""}${className ? ` ${className}` : ""}`}
    >
      {chars.map((char, idx) => (
        <input
          key={idx}
          ref={(node) => {
            refs.current[idx] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          aria-label={`第 ${idx + 1} 位验证码`}
          aria-invalid={Boolean(error) || undefined}
          className={`my-otp-cell my-tabular${char ? " is-filled" : ""}`}
          value={char}
          onPaste={handlePaste}
          onKeyDown={(event) => handleKeyDown(event, idx)}
          onChange={(event) => {
            const digit = event.target.value.replace(/\D/g, "").slice(-1);
            if (!digit) return;
            const next = [...chars];
            next[idx] = digit;
            updateAt(next);
            if (idx < length - 1) {
              refs.current[idx + 1]?.focus();
            }
          }}
        />
      ))}
    </div>
  );

  if (!label && !helpText && !error) return boxes;

  return (
    <FormField label={label} helpText={helpText} error={error}>
      {boxes}
    </FormField>
  );
}
