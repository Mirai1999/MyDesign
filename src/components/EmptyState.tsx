import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`my-empty${compact ? " my-empty--compact" : ""}${className ? ` ${className}` : ""}`}>
      {icon ? (
        <div className="my-empty-icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h3 className="my-empty-title">{title}</h3>
      {description ? <p className="my-empty-desc">{description}</p> : null}
      {action || secondaryAction ? (
        <div className="my-empty-actions">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
