import { useId, useRef, useState, type DragEvent } from "react";
import { ImagePlus, X } from "lucide-react";

export interface PhotoUploadItem {
  id: string;
  url: string;
  name: string;
  tag?: string;
}

export interface PhotoUploaderProps {
  items: ReadonlyArray<PhotoUploadItem>;
  onAddFiles: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onPreview?: (index: number) => void;
  maxCount?: number;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  hint?: string;
  className?: string;
}

export function PhotoUploader({
  items,
  onAddFiles,
  onRemove,
  onPreview,
  maxCount = 9,
  accept = "image/*",
  multiple = true,
  disabled = false,
  label = "添加照片",
  hint,
  className = "",
}: PhotoUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const remaining = Math.max(0, maxCount - items.length);
  const canAdd = !disabled && remaining > 0;

  const commitFiles = (fileList: FileList | null) => {
    if (!fileList || !canAdd) return;
    const picked = Array.from(fileList).slice(0, remaining);
    if (picked.length > 0) onAddFiles(picked);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    commitFiles(event.dataTransfer.files);
  };

  return (
    <div
      className={`my-uploader${dragging ? " is-dragging" : ""}${className ? ` ${className}` : ""}`}
      onDragOver={(event) => {
        if (!canAdd) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="my-uploader-head">
        <span className="my-field-label">{label}</span>
        <span className="my-uploader-count my-tabular">
          {items.length} / {maxCount}
        </span>
      </div>

      <div className="my-uploader-grid">
        {items.map((item, idx) => (
          <div key={item.id} className="my-uploader-thumb">
            <button
              type="button"
              className="my-uploader-preview-btn"
              aria-label={`预览 ${item.name}`}
              onClick={() => onPreview?.(idx)}
            >
              <img src={item.url} alt={item.name} />
            </button>
            {item.tag ? <span className="my-uploader-tag">{item.tag}</span> : null}
            {onRemove && !disabled ? (
              <button
                type="button"
                className="my-uploader-remove my-hit-target"
                aria-label={`移除 ${item.name}`}
                onClick={() => onRemove(item.id)}
              >
                <X size={13} strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ))}

        {canAdd ? (
          <button
            type="button"
            className="my-uploader-add"
            aria-label={label}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={22} strokeWidth={1.7} aria-hidden="true" />
            <span>选择照片</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={!canAdd}
        className="my-sr-only"
        onChange={(event) => {
          commitFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {hint ? <p className="my-field-help">{hint}</p> : null}
    </div>
  );
}
