import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Check, X } from "lucide-react";

export interface ChipProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  selected?: boolean;
  showCheckmark?: boolean;
  closable?: boolean;
  onRemove?: () => void;
  roleType?: "button" | "radio";
  size?: "sm" | "md";
  tone?: "accent" | "tinted";
  icon?: ReactNode;
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  {
    selected = false,
    showCheckmark = false,
    closable = false,
    onRemove,
    roleType = "button",
    size = "md",
    tone = "accent",
    icon,
    disabled,
    type = "button",
    className = "",
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    "my-chip",
    "my-hit-target",
    size === "sm" ? "my-chip--sm" : "",
    tone === "tinted" ? "my-chip--tinted" : "",
    selected ? "is-selected" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const ariaSelection =
    roleType === "radio"
      ? { role: "radio" as const, "aria-checked": selected }
      : { "aria-pressed": selected };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={classes}
      {...ariaSelection}
      {...rest}
    >
      {selected && showCheckmark ? (
        <Check size={14} strokeWidth={2.3} className="my-chip-check" aria-hidden="true" />
      ) : icon ? (
        <span className="my-btn-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
      {closable && onRemove && !disabled ? (
        <span
          role="button"
          tabIndex={-1}
          aria-label="移除"
          className="my-chip-remove"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <X size={13} strokeWidth={2.2} aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
});

export interface ChipOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface ChipGroupBaseProps<T extends string> {
  options: ReadonlyArray<ChipOption<T>>;
  allowUnlimited?: boolean;
  unlimitedLabel?: string;
  showCheckmark?: boolean;
  size?: "sm" | "md";
  tone?: "accent" | "tinted";
  disabled?: boolean;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

export interface SingleChipGroupProps<T extends string = string>
  extends ChipGroupBaseProps<T> {
  mode: "single";
  value: T | undefined;
  onChange: (value: T | undefined) => void;
}

export interface MultipleChipGroupProps<T extends string = string>
  extends ChipGroupBaseProps<T> {
  mode: "multiple";
  value: ReadonlyArray<T>;
  max?: number;
  onChange: (value: T[]) => void;
}

export type ChipGroupProps<T extends string = string> =
  | SingleChipGroupProps<T>
  | MultipleChipGroupProps<T>;

export function ChipGroup<T extends string = string>(props: ChipGroupProps<T>) {
  const {
    options,
    allowUnlimited = false,
    unlimitedLabel = "不限",
    showCheckmark = props.mode === "multiple",
    size = "md",
    tone = "accent",
    disabled = false,
    ariaLabel,
    id,
    className = "",
  } = props;

  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const unlimitedActive =
    allowUnlimited &&
    (props.mode === "single" ? props.value === undefined : props.value.length === 0);

  if (props.mode === "single") {
    const entries = [
      ...(allowUnlimited
        ? [
            {
              key: "__MY_UNLIMITED__",
              label: unlimitedLabel,
              icon: undefined as ReactNode,
              disabled,
              selected: unlimitedActive,
              onSelect: () => props.onChange(undefined),
            },
          ]
        : []),
      ...options.map((opt) => ({
        key: opt.value,
        label: opt.label,
        icon: opt.icon,
        disabled: disabled || Boolean(opt.disabled),
        selected: !unlimitedActive && props.value === opt.value,
        onSelect: () => props.onChange(opt.value),
      })),
    ];

    const selectedIndex = entries.findIndex((e) => e.selected);
    const firstEnabled = entries.findIndex((e) => !e.disabled);
    const activeTabIndex = selectedIndex >= 0 ? selectedIndex : Math.max(0, firstEnabled);

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let step = 0;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") step = 1;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") step = -1;
      else return;

      event.preventDefault();
      for (let offset = 1; offset <= entries.length; offset += 1) {
        const next = (index + step * offset + entries.length) % entries.length;
        if (!entries[next].disabled) {
          entries[next].onSelect();
          radioRefs.current[next]?.focus();
          return;
        }
      }
    };

    return (
      <div
        id={id}
        role="radiogroup"
        aria-label={ariaLabel}
        className={`my-chip-group${className ? ` ${className}` : ""}`}
      >
        {entries.map((entry, idx) => (
          <Chip
            key={entry.key}
            ref={(el) => {
              radioRefs.current[idx] = el;
            }}
            roleType="radio"
            size={size}
            tone={tone}
            icon={entry.icon}
            showCheckmark={showCheckmark}
            selected={entry.selected}
            disabled={entry.disabled}
            tabIndex={idx === activeTabIndex ? 0 : -1}
            onClick={entry.onSelect}
            onKeyDown={(event) => onKeyDown(event, idx)}
          >
            {entry.label}
          </Chip>
        ))}
      </div>
    );
  }

  const atLimit = props.max !== undefined && props.value.length >= props.max;

  const toggleMulti = (optVal: T) => {
    if (disabled) return;
    if (props.value.includes(optVal)) {
      props.onChange(props.value.filter((v) => v !== optVal));
    } else if (!atLimit) {
      props.onChange([...props.value, optVal]);
    }
  };

  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel}
      className={`my-chip-group${className ? ` ${className}` : ""}`}
    >
      {allowUnlimited ? (
        <Chip
          size={size}
          tone={tone}
          showCheckmark={showCheckmark}
          selected={unlimitedActive}
          disabled={disabled}
          onClick={() => props.onChange([])}
        >
          {unlimitedLabel}
        </Chip>
      ) : null}
      {options.map((opt) => {
        const selected = props.value.includes(opt.value);
        const itemDisabled = disabled || Boolean(opt.disabled) || (!selected && atLimit);
        return (
          <Chip
            key={opt.value}
            size={size}
            tone={tone}
            icon={opt.icon}
            showCheckmark={showCheckmark}
            selected={selected}
            disabled={itemDisabled}
            onClick={() => toggleMulti(opt.value)}
          >
            {opt.label}
          </Chip>
        );
      })}
    </div>
  );
}

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T | undefined;
  onChange: (value: T) => void;
  tone?: "accent" | "surface";
  size?: "sm" | "md";
  fullWidth?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  id?: string;
  className?: string;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  tone = "accent",
  size = "md",
  fullWidth = false,
  disabled = false,
  ariaLabel,
  id,
  className = "",
}: SegmentedControlProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [thumb, setThumb] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const firstEnabled = options.findIndex((opt) => !(disabled || opt.disabled));
  const activeTabIndex = selectedIndex >= 0 ? selectedIndex : Math.max(0, firstEnabled);

  const measureThumb = useCallback(() => {
    const track = trackRef.current;
    const item = selectedIndex >= 0 ? itemRefs.current[selectedIndex] : null;
    if (!track || !item) {
      setThumb((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    setThumb({
      x: item.offsetLeft,
      w: item.offsetWidth,
      ready: item.offsetWidth > 0,
    });
  }, [selectedIndex]);

  useLayoutEffect(() => {
    measureThumb();
  }, [measureThumb, options.length, size, fullWidth]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined" || !trackRef.current) return;
    const ro = new ResizeObserver(measureThumb);
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measureThumb]);

  const selectByIndex = (idx: number) => {
    const opt = options[idx];
    if (!opt || disabled || opt.disabled) return;
    onChange(opt.value);
    itemRefs.current[idx]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (disabled || options.length === 0) return;
    let step = 0;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") step = 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") step = -1;
    else if (event.key === "Home") {
      event.preventDefault();
      if (firstEnabled >= 0) selectByIndex(firstEnabled);
      return;
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = options.length - 1; i >= 0; i -= 1) {
        if (!options[i].disabled) {
          selectByIndex(i);
          return;
        }
      }
      return;
    } else return;

    event.preventDefault();
    for (let offset = 1; offset <= options.length; offset += 1) {
      const candidate = (index + step * offset + options.length) % options.length;
      if (!options[candidate].disabled) {
        selectByIndex(candidate);
        return;
      }
    }
  };

  const thumbStyle: CSSProperties = thumb.ready
    ? {
        width: thumb.w,
        transform: `translateX(${thumb.x}px)`,
        opacity: 1,
      }
    : { opacity: 0 };

  return (
    <div
      ref={trackRef}
      id={id}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={[
        "my-seg",
        `my-seg--${tone}`,
        size === "sm" ? "my-seg--sm" : "",
        fullWidth ? "my-seg--full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="my-seg-indicator" style={thumbStyle} aria-hidden="true" />
      {options.map((opt, idx) => {
        const isSelected = opt.value === value;
        const itemDisabled = disabled || Boolean(opt.disabled);
        return (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={idx === activeTabIndex ? 0 : -1}
            disabled={itemDisabled}
            className={`my-seg-item my-hit-target${isSelected ? " is-selected" : ""}`}
            onClick={() => {
              if (!itemDisabled) onChange(opt.value);
            }}
            onKeyDown={(event) => handleKeyDown(event, idx)}
          >
            {opt.icon ? (
              <span className="my-btn-icon" aria-hidden="true">
                {opt.icon}
              </span>
            ) : null}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
