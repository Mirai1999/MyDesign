import { useId, useRef, type MouseEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { usePresence } from "../hooks/usePresence";
import { useScrollLock } from "../hooks/useScrollLock";
import { Button, type ButtonVariant } from "./Button";

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  footer?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  hideCloseButton?: boolean;
  returnFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  bodyClassName?: string;
  id?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  footer,
  children,
  closeLabel = "关闭",
  closeOnBackdrop = true,
  closeOnEsc = true,
  hideCloseButton = false,
  returnFocusRef,
  className = "",
  bodyClassName = "",
  id,
}: ModalProps) {
  const presence = usePresence(open, 180);
  const autoId = useId();
  const baseId = id ?? `my-modal-${autoId}`;
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const mouseDownOnBackdrop = useRef(false);

  const dialogRef = useFocusTrap<HTMLElement>({
    active: open,
    onEscape: closeOnEsc ? onClose : undefined,
    returnFocusRef,
  });
  useScrollLock(open);

  if (!presence.mounted || typeof document === "undefined") return null;

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    mouseDownOnBackdrop.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (
      closeOnBackdrop &&
      mouseDownOnBackdrop.current &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
    mouseDownOnBackdrop.current = false;
  };

  return createPortal(
    <div
      className="my-overlay-backdrop my-overlay-backdrop--dialog"
      data-my-overlay
      data-state={presence.state}
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <section
        ref={dialogRef}
        id={baseId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-state={presence.state}
        className={`my-dialog-surface my-dialog-surface--${size}${className ? ` ${className}` : ""}`}
      >
        <header className="my-dialog-header">
          <div className="my-dialog-heading">
            <h2 id={titleId} className="my-dialog-title">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="my-dialog-desc">
                {description}
              </p>
            ) : null}
          </div>
          {!hideCloseButton ? (
            <Button
              variant="icon"
              size="md"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </Button>
          ) : null}
        </header>

        <div className={`my-dialog-body${bodyClassName ? ` ${bodyClassName}` : ""}`}>
          {children}
        </div>

        {footer ? <footer className="my-dialog-footer">{footer}</footer> : null}
      </section>
    </div>,
    document.body,
  );
}

export interface AlertDialogAction {
  label: string;
  variant?: ButtonVariant;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface AlertDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  confirmVariant?: "primary" | "danger" | "danger-solid";
  confirmLoading?: boolean;
  extraAction?: AlertDialogAction;
  error?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  allowEsc?: boolean;
  returnFocusRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
  className?: string;
  id?: string;
}

export function AlertDialog({
  open,
  title,
  description,
  cancelLabel = "取消",
  confirmLabel,
  confirmVariant = "danger-solid",
  confirmLoading = false,
  extraAction,
  error,
  busy = false,
  onCancel,
  onConfirm,
  allowEsc = true,
  returnFocusRef,
  children,
  className = "",
  id,
}: AlertDialogProps) {
  const presence = usePresence(open, 180);
  const autoId = useId();
  const baseId = id ?? `my-alert-${autoId}`;
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;

  const alertRef = useFocusTrap<HTMLElement>({
    active: open,
    onEscape: !busy && allowEsc ? onCancel : undefined,
    returnFocusRef,
  });
  useScrollLock(open);

  if (!presence.mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="my-overlay-backdrop my-overlay-backdrop--alert"
      data-my-overlay
      data-state={presence.state}
    >
      <section
        ref={alertRef}
        id={baseId}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-state={presence.state}
        className={`my-dialog-surface my-dialog-surface--sm${className ? ` ${className}` : ""}`}
      >
        <header className="my-dialog-header my-dialog-header--borderless">
          <div className="my-dialog-heading">
            <h2 id={titleId} className="my-dialog-title">
              {title}
            </h2>
          </div>
        </header>

        <div className="my-dialog-body my-dialog-body--alert">
          {description ? (
            <div id={descId} className="my-dialog-desc">
              {description}
            </div>
          ) : null}
          {children}
          {error ? (
            <p className="my-field-error" role="alert" style={{ marginTop: 12 }}>
              {error}
            </p>
          ) : null}
        </div>

        <footer className="my-dialog-footer my-dialog-footer--alert">
          <Button variant="secondary" data-autofocus disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          {extraAction ? (
            <Button
              variant={extraAction.variant ?? "secondary"}
              disabled={busy || extraAction.disabled}
              loading={extraAction.loading}
              onClick={extraAction.onClick}
            >
              {extraAction.label}
            </Button>
          ) : null}
          <Button
            variant={confirmVariant}
            disabled={busy}
            loading={confirmLoading || (busy && !extraAction?.loading)}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
