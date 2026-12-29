import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
  content?: ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (key: T) => void;
  ariaLabel?: string;
  variant?: "line" | "pill";
  id?: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel = "标签页",
  variant = "line",
  id,
  className = "",
}: TabsProps<T>) {
  const autoId = useId();
  const baseId = id ?? `my-tabs-${autoId}`;
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [bar, setBar] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.key === value),
  );

  const measure = useCallback(() => {
    const el = tabRefs.current[activeIndex];
    if (!el) return;
    setBar({ x: el.offsetLeft, w: el.offsetWidth, ready: el.offsetWidth > 0 });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items.length, variant]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined" || !listRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [measure]);

  const move = (idx: number, step: 1 | -1) => {
    for (let offset = 1; offset <= items.length; offset += 1) {
      const next = (idx + step * offset + items.length) % items.length;
      if (!items[next].disabled) {
        onChange(items[next].key);
        tabRefs.current[next]?.focus();
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(idx, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(idx, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = items.findIndex((item) => !item.disabled);
      if (first >= 0) {
        onChange(items[first].key);
        tabRefs.current[first]?.focus();
      }
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i].disabled) {
          onChange(items[i].key);
          tabRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const activeItem = items[activeIndex];
  const barStyle: CSSProperties = bar.ready
    ? { width: bar.w, transform: `translateX(${bar.x}px)`, opacity: 1 }
    : { opacity: 0 };

  return (
    <div id={baseId} className={`my-tabs my-tabs--${variant}${className ? ` ${className}` : ""}`}>
      <div ref={listRef} role="tablist" aria-label={ariaLabel} className="my-tabs-list">
        {variant === "line" ? (
          <span className="my-tabs-indicator" style={barStyle} aria-hidden="true" />
        ) : null}
        {items.map((item, idx) => {
          const selected = item.key === value;
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabRefs.current[idx] = node;
              }}
              id={`${baseId}-tab-${item.key}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={item.content !== undefined ? `${baseId}-panel-${item.key}` : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              className={`my-tab my-hit-target${selected ? " is-active" : ""}`}
              onClick={() => {
                if (!item.disabled) onChange(item.key);
              }}
              onKeyDown={(event) => handleKeyDown(event, idx)}
            >
              {item.icon ? (
                <span className="my-btn-icon" aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              <span>{item.label}</span>
              {item.badge !== undefined ? (
                <span className="my-tab-badge my-tabular">{item.badge}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeItem && activeItem.content !== undefined ? (
        <div
          id={`${baseId}-panel-${activeItem.key}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.key}`}
          className="my-tabs-panel"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
