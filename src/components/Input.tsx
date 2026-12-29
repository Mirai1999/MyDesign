import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { X } from "lucide-react";

export interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  helpText?: string;
  error?: string;
  counter?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  helpText,
  error,
  counter,
  id,
  className = "",
  children,
}: FormFieldProps) {
  const autoId = useId();
  const baseId = id ?? `my-field-${autoId}`;
  const errorId = `${baseId}-error`;
  const helpId = `${baseId}-help`;

  return (
    <div className={`my-field${error ? " is-invalid" : ""}${className ? ` ${className}` : ""}`}>
      {label ? (
        <label htmlFor={htmlFor} className="my-field-label">
          <span>{label}</span>
          {required ? (
            <span className="my-field-required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {children}

      {helpText || error || counter ? (
        <div className="my-field-meta">
          <div className="my-field-meta-left">
            {error ? (
              <p id={errorId} className="my-field-error" role="alert">
                {error}
              </p>
            ) : helpText ? (
              <p id={helpId} className="my-field-help">
                {helpText}
              </p>
            ) : null}
          </div>
          {counter ? <span className="my-field-counter my-tabular">{counter}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  label?: string;
  helpText?: string;
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  clearable?: boolean;
  showCount?: boolean;
  onClear?: () => void;
  /** Fires on Enter only when CJK IME composition is NOT active (prevents accidental submit). */
  onEnterConfirm?: (value: string) => void;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helpText,
    error,
    prefix,
    suffix,
    clearable = false,
    showCount = false,
    onClear,
    onEnterConfirm,
    required,
    disabled,
    readOnly,
    value,
    maxLength,
    id,
    className = "",
    wrapperClassName = "",
    onKeyDown,
    onChange,
    ...rest
  },
  forwardedRef,
) {
  const autoId = useId();
  const inputId = id ?? `my-input-${autoId}`;
  const localRef = useRef<HTMLInputElement | null>(null);
  const composingRef = useRef(false);
  const compositionEndedAt = useRef(-Infinity);
  const [composing, setComposing] = useState(false);

  const setRef = (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    const onStart = () => {
      composingRef.current = true;
      setComposing(true);
    };
    const onEnd = () => {
      composingRef.current = false;
      compositionEndedAt.current = Date.now();
      setComposing(false);
    };
    el.addEventListener("compositionstart", onStart);
    el.addEventListener("compositionend", onEnd);
    return () => {
      el.removeEventListener("compositionstart", onStart);
      el.removeEventListener("compositionend", onEnd);
    };
  }, []);

  const strValue = typeof value === "string" ? value : value !== undefined ? String(value) : "";
  const charCount = Array.from(strValue).length;
  const counter =
    showCount && maxLength
      ? composing
        ? "输入中…"
        : `${charCount} / ${maxLength}`
      : undefined;

  const canClear = clearable && !disabled && !readOnly && strValue.length > 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key !== "Enter") {
      if (!event.nativeEvent.isComposing && !composingRef.current && event.keyCode !== 229) {
        compositionEndedAt.current = -Infinity;
      }
      return;
    }
    if (
      onEnterConfirm &&
      !event.nativeEvent.isComposing &&
      !composingRef.current &&
      event.keyCode !== 229 &&
      Date.now() - compositionEndedAt.current > 100
    ) {
      onEnterConfirm(event.currentTarget.value);
    }
  };

  const control = (
    <div
      className={`my-input-shell${error ? " is-invalid" : ""}${disabled ? " is-disabled" : ""}${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
    >
      {prefix ? (
        <span className="my-input-affix my-input-affix--prefix" aria-hidden="true">
          {prefix}
        </span>
      ) : null}

      <input
        ref={setRef}
        id={inputId}
        className={`my-input${className ? ` ${className}` : ""}`}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        onKeyDown={handleKeyDown}
        onChange={onChange}
        {...rest}
      />

      {canClear ? (
        <button
          type="button"
          className="my-input-clear my-hit-target"
          aria-label="清空输入"
          onClick={() => {
            onClear?.();
            localRef.current?.focus();
          }}
        >
          <X size={14} strokeWidth={2.1} aria-hidden="true" />
        </button>
      ) : null}

      {suffix ? (
        <span className="my-input-affix my-input-affix--suffix">{suffix}</span>
      ) : null}
    </div>
  );

  if (!label && !helpText && !error && !counter) return control;

  return (
    <FormField
      label={label}
      htmlFor={inputId}
      required={required}
      helpText={helpText}
      error={error}
      counter={counter}
    >
      {control}
    </FormField>
  );
});

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helpText?: string;
  error?: string;
  showCount?: boolean;
  wrapperClassName?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    label,
    helpText,
    error,
    showCount = false,
    required,
    disabled,
    value,
    maxLength,
    rows = 4,
    id,
    className = "",
    wrapperClassName = "",
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? `my-textarea-${autoId}`;
  const strValue = typeof value === "string" ? value : value !== undefined ? String(value) : "";
  const counter =
    showCount && maxLength ? `${Array.from(strValue).length} / ${maxLength}` : undefined;

  const control = (
    <div
      className={`my-input-shell my-input-shell--textarea${error ? " is-invalid" : ""}${disabled ? " is-disabled" : ""}${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
    >
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`my-textarea${className ? ` ${className}` : ""}`}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        {...rest}
      />
    </div>
  );

  if (!label && !helpText && !error && !counter) return control;

  return (
    <FormField
      label={label}
      htmlFor={inputId}
      required={required}
      helpText={helpText}
      error={error}
      counter={counter}
    >
      {control}
    </FormField>
  );
});
