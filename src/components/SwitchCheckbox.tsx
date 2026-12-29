import { useId, type ReactNode } from "react";
import { Check, Minus } from "lucide-react";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: string;
  disabled?: boolean;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  ariaLabel,
  id,
  className = "",
}: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? `my-switch-${autoId}`;

  return (
    <label
      htmlFor={switchId}
      className={`my-switch-row${disabled ? " is-disabled" : ""}${className ? ` ${className}` : ""}`}
    >
      {label || description ? (
        <span className="my-switch-copy">
          {label ? <span className="my-switch-label">{label}</span> : null}
          {description ? <small className="my-switch-desc">{description}</small> : null}
        </span>
      ) : null}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={!label ? ariaLabel : undefined}
        disabled={disabled}
        className={`my-switch my-hit-target${checked ? " is-checked" : ""}`}
        onClick={() => {
          if (!disabled) onChange(!checked);
        }}
      >
        <span className="my-switch-thumb" aria-hidden="true" />
      </button>
    </label>
  );
}

export interface CheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = "",
}: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? `my-check-${autoId}`;

  return (
    <label
      htmlFor={inputId}
      className={`my-checkbox-row${disabled ? " is-disabled" : ""}${className ? ` ${className}` : ""}`}
    >
      <span className={`my-checkbox-box my-hit-target${checked || indeterminate ? " is-checked" : ""}`}>
        <input
          id={inputId}
          type="checkbox"
          className="my-checkbox-native"
          checked={checked}
          disabled={disabled}
          aria-checked={indeterminate ? "mixed" : checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {indeterminate ? (
          <Minus size={13} strokeWidth={2.5} aria-hidden="true" />
        ) : checked ? (
          <Check size={13} strokeWidth={2.5} aria-hidden="true" />
        ) : null}
      </span>
      {label || description ? (
        <span className="my-checkbox-copy">
          {label ? <span className="my-checkbox-label">{label}</span> : null}
          {description ? <small className="my-checkbox-desc">{description}</small> : null}
        </span>
      ) : null}
    </label>
  );
}
