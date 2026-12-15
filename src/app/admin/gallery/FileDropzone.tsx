"use client";

import { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface FileDropzoneProps {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  disabled?: boolean;
}

const ONE_MB = 1024 * 1024; // 1,048,576 bytes

export default function FileDropzone({
  files,
  onChange,
  maxFiles = 12,
  maxSizeMB = 1,
  accept = "image/*",
  disabled = false,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);

  if (
    previews.length !== files.length ||
    previews.some((p, i) => p.file !== files[i])
  ) {
    for (const p of previews) URL.revokeObjectURL(p.url);
    setPreviews(files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  }

  function validateAndAdd(incoming: FileList | File[]) {
    setError(null);
    const list = Array.from(incoming);

    // 1. Type check
    const typeOk = list.filter((f) =>
      accept === "image/*" ? f.type.startsWith("image/") : true
    );
    const rejectedType = list.length - typeOk.length;

    // 2. Size check — STRICTLY UNDER 1 MB
    const maxBytes = maxSizeMB * ONE_MB;
    const sizeOk = typeOk.filter((f) => f.size < maxBytes); // ← STRICT <
    const rejectedSize = typeOk.length - sizeOk.length;

    // 3. Count check
    const room = Math.max(0, maxFiles - files.length);
    const toAdd = sizeOk.slice(0, room);
    const rejectedCount = sizeOk.length - toAdd.length;

    const problems: string[] = [];
    if (rejectedType > 0) {
      problems.push(
        `${rejectedType} file${rejectedType > 1 ? "s" : ""} rejected — only images are allowed.`
      );
    }
    if (rejectedSize > 0) {
      problems.push(
        `${rejectedSize} file${rejectedSize > 1 ? "s" : ""} rejected — must be under ${maxSizeMB} MB.`
      );
    }
    if (rejectedCount > 0) {
      problems.push(
        `Only ${room} more file${room === 1 ? "" : "s"} allowed (max ${maxFiles} total).`
      );
    }

    if (problems.length > 0) setError(problems.join(" "));

    if (toAdd.length > 0) onChange([...files, ...toAdd]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    validateAndAdd(e.dataTransfer.files);
  }

  function removeAt(index: number) {
    const next = files.slice();
    next.splice(index, 1);
    onChange(next);
    setError(null);
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < ONE_MB) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / ONE_MB).toFixed(2)} MB`;
  }

  const maxBytes = maxSizeMB * ONE_MB;
  const oversize = files.filter((f) => f.size >= maxBytes); // ← STRICT

  return (
    <div>
      <div
        className={`admin-upload-area ${
          dragging ? "admin-upload-area-dragging" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          borderColor: dragging ? "var(--orange)" : undefined,
          background: dragging ? "#fffaf5" : undefined,
        }}
      >
        <Upload size={32} style={{ color: "var(--orange)", marginBottom: 8 }} />
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "var(--navy)" }}>
          {dragging ? "Drop images here" : "Click or drag images to upload"}
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--muted)" }}>
          PNG, JPG, WebP — under {maxSizeMB} MB each, max {maxFiles} files
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={maxFiles > 1}
          hidden
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files) validateAndAdd(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p className="admin-form-error" style={{ marginTop: 8 }} role="alert">
          {error}
        </p>
      )}

      {oversize.length > 0 && (
        <p className="admin-form-error" style={{ marginTop: 8 }} role="alert">
          {oversize.length} selected file{oversize.length > 1 ? "s" : ""} are not
          under {maxSizeMB} MB. Remove and re-upload.
        </p>
      )}

      {previews.length > 0 && (
        <div
          style={{
            marginTop: 16,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
            gap: 12,
          }}
        >
          {previews.map(({ file, url }, index) => {
            const tooBig = file.size >= maxBytes;
            return (
              <div
                key={`${file.name}-${index}`}
                style={{
                  position: "relative",
                  border: `1px solid ${tooBig ? "var(--danger, #dc2626)" : "var(--border)"}`,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#f8fafc",
                }}
              >
                <img
                  src={url}
                  alt={file.name}
                  style={{
                    width: "100%",
                    height: 90,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    padding: "6px 8px",
                    fontSize: 10,
                    color: "var(--muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title={file.name}
                >
                  {file.name}
                </div>
                <div
                  style={{
                    padding: "0 8px 6px",
                    fontSize: 9,
                    color: tooBig ? "var(--danger, #dc2626)" : "#94a3b8",
                    fontWeight: tooBig ? 700 : 400,
                  }}
                >
                  {formatSize(file.size)}
                  {tooBig && " — over 1 MB"}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAt(index);
                  }}
                  aria-label={`Remove ${file.name}`}
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    border: 0,
                    background: "rgba(15, 23, 42, 0.75)",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {previews.length === 0 && (
        <div
          style={{
            marginTop: 12,
            padding: "12px 0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: "#94a3b8",
            fontSize: 12,
          }}
        >
          <ImageIcon size={14} />
          No images selected yet
        </div>
      )}
    </div>
  );
}