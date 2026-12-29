import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastOptions {
  id?: string;
  tone?: ToastTone;
  title?: string;
  message: string;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
  closable?: boolean;
}

interface ToastRecord extends Required<Pick<ToastOptions, "id" | "tone" | "message" | "duration" | "closable">> {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  closing?: boolean;
}

export interface ToastApi {
  show: (options: ToastOptions) => string;
  info: (message: string, options?: Omit<ToastOptions, "message" | "tone">) => string;
  success: (message: string, options?: Omit<ToastOptions, "message" | "tone">) => string;
  warning: (message: string, options?: Omit<ToastOptions, "message" | "tone">) => string;
  danger: (message: string, options?: Omit<ToastOptions, "message" | "tone">) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastApi | null>(null);
let imperativeHandler: ToastApi | null = null;
let sequence = 0;

function nextId(): string {
  sequence += 1;
  return `my-toast-${sequence}`;
}

export const toast: ToastApi = {
  show: (options) => imperativeHandler?.show(options) ?? "",
  info: (message, options) => imperativeHandler?.info(message, options) ?? "",
  success: (message, options) => imperativeHandler?.success(message, options) ?? "",
  warning: (message, options) => imperativeHandler?.warning(message, options) ?? "",
  danger: (message, options) => imperativeHandler?.danger(message, options) ?? "",
  dismiss: (id) => imperativeHandler?.dismiss(id),
  clear: () => imperativeHandler?.clear(),
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "success":
      return <CheckCircle2 size={18} strokeWidth={1.9} aria-hidden="true" />;
    case "warning":
      return <TriangleAlert size={18} strokeWidth={1.9} aria-hidden="true" />;
    case "danger":
      return <AlertCircle size={18} strokeWidth={1.9} aria-hidden="true" />;
    default:
      return <Info size={18} strokeWidth={1.9} aria-hidden="true" />;
  }
}

export interface ToastProviderProps {
  maxVisible?: number;
  children: ReactNode;
}

export function ToastProvider({ maxVisible = 3, children }: ToastProviderProps) {
  const [items, setItems] = useState<ToastRecord[]>([]);
  const timers = useRef<Map<string, number>>(new Map());
  const paused = useRef<Set<string>>(new Set());

  const clearTimer = useCallback((id: string) => {
    const existing = timers.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timers.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, closing: true } : item)),
      );
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, 180);
    },
    [clearTimer],
  );

  const scheduleDismiss = useCallback(
    (id: string, duration: number) => {
      if (duration <= 0) return;
      clearTimer(id);
      const timer = window.setTimeout(() => {
        if (!paused.current.has(id)) {
          dismiss(id);
        }
      }, duration);
      timers.current.set(id, timer);
    },
    [clearTimer, dismiss],
  );

  const show = useCallback(
    (options: ToastOptions): string => {
      const id = options.id ?? nextId();
      const record: ToastRecord = {
        id,
        tone: options.tone ?? "info",
        title: options.title,
        message: options.message,
        duration: options.duration ?? 3600,
        actionLabel: options.actionLabel,
        onAction: options.onAction,
        closable: options.closable ?? true,
      };

      setItems((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        return [...filtered, record].slice(-maxVisible);
      });

      scheduleDismiss(id, record.duration);
      return id;
    },
    [maxVisible, scheduleDismiss],
  );

  const clear = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current.clear();
    setItems([]);
  }, []);

  const api: ToastApi = {
    show,
    info: (message, options) => show({ ...options, message, tone: "info" }),
    success: (message, options) => show({ ...options, message, tone: "success" }),
    warning: (message, options) => show({ ...options, message, tone: "warning" }),
    danger: (message, options) => show({ ...options, message, tone: "danger" }),
    dismiss,
    clear,
  };

  useEffect(() => {
    imperativeHandler = api;
    return () => {
      if (imperativeHandler === api) imperativeHandler = null;
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    };
  });

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== "undefined" && items.length > 0
        ? createPortal(
            <div className="my-toast-viewport" aria-live="polite" aria-atomic="false">
              {items.map((item) => (
                <div
                  key={item.id}
                  role={item.tone === "danger" ? "alert" : "status"}
                  data-state={item.closing ? "closing" : "open"}
                  className={`my-toast my-toast--${item.tone}`}
                  onPointerEnter={() => {
                    paused.current.add(item.id);
                    clearTimer(item.id);
                  }}
                  onPointerLeave={() => {
                    paused.current.delete(item.id);
                    scheduleDismiss(item.id, Math.min(item.duration, 1800));
                  }}
                >
                  <span className="my-toast-icon">
                    <ToastIcon tone={item.tone} />
                  </span>
                  <div className="my-toast-body">
                    {item.title ? <strong className="my-toast-title">{item.title}</strong> : null}
                    <p className="my-toast-message">{item.message}</p>
                  </div>
                  {item.actionLabel && item.onAction ? (
                    <button
                      type="button"
                      className="my-toast-action my-hit-target"
                      onClick={() => {
                        item.onAction?.();
                        dismiss(item.id);
                      }}
                    >
                      {item.actionLabel}
                    </button>
                  ) : null}
                  {item.closable ? (
                    <button
                      type="button"
                      className="my-toast-close my-hit-target"
                      aria-label="关闭提示"
                      onClick={() => dismiss(item.id)}
                    >
                      <X size={15} strokeWidth={2} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return toast;
  }
  return ctx;
}
