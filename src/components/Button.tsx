import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-solid"
  | "icon";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  suffixIcon?: ReactNode;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    size = "md",
    loading = false,
    loadingText,
    icon,
    suffixIcon,
    block = false,
    disabled,
    type = "button",
    className = "",
    children,
    ...rest
  },
  ref,
) {
  const needsHitTarget = size === "sm" || variant === "icon";
  const classes = [
    "my-btn",
    `my-btn--${variant}`,
    `my-btn--${size}`,
    block ? "my-btn--block" : "",
    needsHitTarget ? "my-hit-target" : "",
    loading ? "is-loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const isIconOnly = variant === "icon" && !children && !loadingText;

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className="my-btn-spinner" aria-hidden="true" />
      ) : icon ? (
        <span className="my-btn-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}

      {!isIconOnly ? (
        <span className="my-btn-label">
          {loading && loadingText ? loadingText : children}
        </span>
      ) : null}

      {!loading && suffixIcon ? (
        <span className="my-btn-icon" aria-hidden="true">
          {suffixIcon}
        </span>
      ) : null}
    </button>
  );
});
