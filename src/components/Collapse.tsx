import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface CollapseItem {
  key: string;
  title: ReactNode;
  subtitle?: string;
  extra?: ReactNode;
  disabled?: boolean;
  content: ReactNode;
}

export interface CollapseProps {
  items: ReadonlyArray<CollapseItem>;
  accordion?: boolean;
  defaultActiveKeys?: ReadonlyArray<string>;
  activeKeys?: ReadonlyArray<string>;
  onChange?: (keys: string[]) => void;
  className?: string;
}

export function Collapse({
  items,
  accordion = false,
  defaultActiveKeys = [],
  activeKeys: controlledKeys,
  onChange,
  className = "",
}: CollapseProps) {
  const autoId = useId();
  const [uncontrolledKeys, setUncontrolledKeys] = useState<string[]>([...defaultActiveKeys]);
  const currentKeys = controlledKeys ?? uncontrolledKeys;

  const toggle = (key: string) => {
    const isOpen = currentKeys.includes(key);
    let next: string[];
    if (accordion) {
      next = isOpen ? [] : [key];
    } else {
      next = isOpen ? currentKeys.filter((k) => k !== key) : [...currentKeys, key];
    }
    if (controlledKeys === undefined) setUncontrolledKeys(next);
    onChange?.(next);
  };

  return (
    <div className={`my-collapse${className ? ` ${className}` : ""}`}>
      {items.map((item) => {
        const isOpen = currentKeys.includes(item.key);
        const headerId = `${autoId}-hdr-${item.key}`;
        const panelId = `${autoId}-pnl-${item.key}`;

        return (
          <div
            key={item.key}
            className={`my-collapse-item${isOpen ? " is-open" : ""}${item.disabled ? " is-disabled" : ""}`}
          >
            <button
              id={headerId}
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="my-collapse-trigger"
              onClick={() => {
                if (!item.disabled) toggle(item.key);
              }}
            >
              <span className="my-collapse-copy">
                <span className="my-collapse-title">{item.title}</span>
                {item.subtitle ? <small className="my-collapse-subtitle">{item.subtitle}</small> : null}
              </span>
              {item.extra ? <span className="my-collapse-extra">{item.extra}</span> : null}
              <ChevronDown
                size={17}
                strokeWidth={1.8}
                className="my-collapse-chevron"
                aria-hidden="true"
              />
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              aria-hidden={!isOpen}
              className="my-collapse-body-wrap"
            >
              <div className="my-collapse-body">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
