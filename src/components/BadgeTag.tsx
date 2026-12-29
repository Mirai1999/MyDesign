import type { HTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";

export type SemanticTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "gold"
  | "violet";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: SemanticTone;
  dot?: boolean;
  count?: number;
  maxCount?: number;
  children?: ReactNode;
}

export function Badge({
  tone = "accent",
  dot = false,
  count,
  maxCount = 99,
  className = "",
  children,
  ...rest
}: BadgeProps) {
  const displayCount =
    count !== undefined ? (count > maxCount ? `${maxCount}+` : String(count)) : null;

  return (
    <span
      className={`my-badge my-badge--${tone}${dot ? " is-dot" : ""}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {dot ? <span className="my-badge-dot" aria-hidden="true" /> : null}
      {children ?? displayCount}
    </span>
  );
}

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: SemanticTone;
  size?: "sm" | "md";
  icon?: ReactNode;
  closable?: boolean;
  closeLabel?: string;
  onClose?: () => void;
  children: ReactNode;
}

export function Tag({
  tone = "neutral",
  size = "md",
  icon,
  closable = false,
  closeLabel = "移除标签",
  onClose,
  className = "",
  children,
  ...rest
}: TagProps) {
  return (
    <span
      className={`my-tag my-tag--${tone} my-tag--${size}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {icon ? (
        <span className="my-tag-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="my-tag-text">{children}</span>
      {closable ? (
        <button
          type="button"
          className="my-tag-close my-hit-target"
          aria-label={closeLabel}
          onClick={onClose}
        >
          <X size={12} strokeWidth={2.2} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
