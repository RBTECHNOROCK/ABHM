// src/components/admin/content/ResourceForm.tsx
"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { FieldConfig, ResourceConfig } from "@/lib/resources";

interface ResourceFormProps {
  resource: ResourceConfig;
  initial?: Record<string, unknown> | null;
  onSaved: () => void;
  onCancel: () => void;
}

function emptyValues(resource: ResourceConfig): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of resource.fields) {
    out[f.name] = f.type === "checkbox" ? false : "";
  }
  return out;
}

export default function ResourceForm({
  resource,
  initial,
  onSaved,
  onCancel,
}: ResourceFormProps) {
  const isEdit = Boolean(initial);
  const [values, setValues] = useState<Record<string, unknown>>(
    initial ?? emptyValues(resource)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    setValues(initial ?? emptyValues(resource));
    setError(null);
  }, [initial, resource]);

  function setValue(name: string, value: unknown) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleUpload(fieldName: string, file: File) {
    setUploading(fieldName);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      // ⚠️ VERIFY the upload response shape — assumes { data: { url } }
      const res = await api.upload<{ data?: { url?: string } }>(
        "/admin/gallery/upload",
        fd
      );
      const url = res?.data?.url;
      if (!url) throw new Error("Upload succeeded but no URL returned.");
      setValue(fieldName, url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: Record<string, unknown> = {};
    for (const f of resource.fields) {
      const v = values[f.name];
      if (f.required && (v === "" || v == null)) {
        setError(`${f.label} is required.`);
        setSaving(false);
        return;
      }
      if (v !== "" && v != null) payload[f.name] = v;
    }

    try {
      if (isEdit && initial?.id) {
        await api.patch(`${resource.path}/${initial.id}`, payload);
      } else {
        await api.post(resource.path, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function renderField(field: FieldConfig) {
    const v = values[field.name];
    const common = {
      id: field.name,
      name: field.name,
      required: field.required,
      className: "admin-form-input",
    };

    switch (field.type) {
      case "textarea":
        return (
          <textarea
            {...common}
            className="admin-form-textarea"
            value={String(v ?? "")}
            placeholder={field.placeholder}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        );

      case "select":
        return (
          <select
            {...common}
            className="admin-form-select"
            value={String(v ?? "")}
            onChange={(e) => setValue(field.name, e.target.value)}
          >
            <option value="">Select…</option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );

      case "checkbox":
        return (
          <input
            id={field.name}
            name={field.name}
            type="checkbox"
            checked={Boolean(v)}
            onChange={(e) => setValue(field.name, e.target.checked)}
          />
        );

      case "date":
        return (
          <input
            {...common}
            type="date"
            value={String(v ?? "")}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        );

      case "number":
        return (
          <input
            {...common}
            type="number"
            value={String(v ?? "")}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        );

      case "image":
        return (
          <div>
            {v ? (
              <img
                src={String(v)}
                alt=""
                style={{ maxWidth: 200, borderRadius: 8, marginBottom: 8 }}
              />
            ) : null}
            <input
              type="file"
              accept="image/*"
              disabled={uploading === field.name}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(field.name, file);
              }}
            />
            {uploading === field.name && (
              <p className="admin-form-help">Uploading…</p>
            )}
          </div>
        );

      case "text":
      default:
        return (
          <input
            {...common}
            type="text"
            value={String(v ?? "")}
            placeholder={field.placeholder}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        );
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {resource.fields.map((field) => (
        <div className="admin-form-group" key={field.name}>
          <label className="admin-form-label" htmlFor={field.name}>
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {renderField(field)}
          {field.help && <p className="admin-form-help">{field.help}</p>}
        </div>
      ))}

      {error && <p className="admin-form-error">{error}</p>}

      <div className="admin-toolbar-right" style={{ justifyContent: "flex-end" }}>
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="admin-btn admin-btn-accent"
          disabled={saving}
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create"}
        </button>
      </div>
    </form>
  );
}