import type { CSSProperties } from "react";

export interface ProgressProps {
  value?: number;
  indeterminate?: boolean;
  label?: string;
  showValue?: boolean;
  tone?: "accent" | "success" | "warning" | "danger";
  size?: "sm" | "md";
  className?: string;
}

export function Progress({
  value = 0,
  indeterminate = false,
  label,
  showValue = false,
  tone = "accent",
  size = "md",
  className = "",
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={`my-progress-wrap${className ? ` ${className}` : ""}`}>
      {label || showValue ? (
        <div className="my-progress-meta">
          <span>{label ?? ""}</span>
          {showValue && !indeterminate ? (
            <span className="my-tabular">{clamped}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? "进度"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : clamped}
        className={`my-progress my-progress--${tone} my-progress--${size}${indeterminate ? " is-indeterminate" : ""}`}
      >
        <span
          className="my-progress-bar"
          style={
            indeterminate
              ? undefined
              : ({ transform: `scaleX(${clamped / 100})` } as CSSProperties)
          }
        />
      </div>
    </div>
  );
}

export interface SkeletonProps {
  variant?: "text" | "rect" | "circle";
  width?: number | string;
  height?: number | string;
  lines?: number;
  className?: string;
}

export function Skeleton({
  variant = "text",
  width,
  height,
  lines = 1,
  className = "",
}: SkeletonProps) {
  if (variant === "text" && lines > 1) {
    return (
      <div className={`my-skeleton-stack${className ? ` ${className}` : ""}`} aria-hidden="true">
        {Array.from({ length: lines }, (_, index) => (
          <span
            key={index}
            className="my-skeleton my-skeleton--text"
            style={{
              width: index === lines - 1 ? "68%" : width ?? "100%",
              height,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`my-skeleton my-skeleton--${variant}${className ? ` ${className}` : ""}`}
      style={{ width, height }}
    />
  );
}
