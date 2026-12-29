import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export interface ListGroupProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function ListGroup({ title, description, children, className = "" }: ListGroupProps) {
  return (
    <section className={`my-list-group-wrap${className ? ` ${className}` : ""}`}>
      {title ? <h3 className="my-list-group-title">{title}</h3> : null}
      <div className="my-list-group" role="list">
        {children}
      </div>
      {description ? <p className="my-list-group-desc">{description}</p> : null}
    </section>
  );
}

export interface ListCellProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: string;
  value?: ReactNode;
  trailing?: ReactNode;
  arrow?: boolean;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ListCell({
  icon,
  title,
  description,
  value,
  trailing,
  arrow,
  danger = false,
  disabled = false,
  onClick,
  className = "",
}: ListCellProps) {
  const showArrow = arrow ?? Boolean(onClick);
  const classes = [
    "my-list-cell",
    onClick ? "is-clickable" : "",
    danger ? "is-danger" : "",
    disabled ? "is-disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      {icon ? (
        <span className="my-list-cell-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="my-list-cell-copy">
        <span className="my-list-cell-title">{title}</span>
        {description ? <small className="my-list-cell-desc">{description}</small> : null}
      </span>
      {value !== undefined ? <span className="my-list-cell-value">{value}</span> : null}
      {trailing ? <span className="my-list-cell-trailing">{trailing}</span> : null}
      {showArrow ? (
        <ChevronRight size={16} strokeWidth={1.8} className="my-list-cell-arrow" aria-hidden="true" />
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <div role="listitem" className="my-list-cell-item">
        <button type="button" disabled={disabled} className={classes} onClick={onClick}>
          {inner}
        </button>
      </div>
    );
  }

  return (
    <div role="listitem" className={`my-list-cell-item ${classes}`}>
      {inner}
    </div>
  );
}
