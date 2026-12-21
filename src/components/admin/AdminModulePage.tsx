"use client";

import { useEffect, useState } from "react";
import PageHeader from "./PageHeader";
import DataTable, { type Column } from "./DataTable";
import { api, ApiError } from "@/lib/api";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "select"
  | "checkbox"
  | "image"
  | "password";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  placeholder?: string;
  /** Upload endpoint for "image" fields. Defaults to /admin/gallery/upload */
  uploadEndpoint?: string;
}

interface Row extends Record<string, unknown> {
  _id?: string;
  id?: string;
}

function extractRows<T>(response: any): T[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  if (Array.isArray(response?.items)) return response.items;
  return [];
}

function rowId(row: Row): string {
  return String(row.id ?? row._id ?? "");
}

function emptyValues(fields: FieldConfig[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = f.type === "checkbox" ? false : "";
  return out;
}

const UPLOAD_FIELD_NAME = "image";

async function uploadImage(endpoint: string, file: File): Promise<string> {
  const fd = new FormData();
  fd.append(UPLOAD_FIELD_NAME, file);

  const res = await api.upload<unknown>(endpoint, fd);

  const url =
    (res as any)?.data?.url ??
    (res as any)?.data?.secure_url ??
    (res as any)?.url ??
    (res as any)?.data?.imageUrl ??
    "";
  if (!url) {
    throw new Error(
      "Upload succeeded but the server response did not contain a URL."
    );
  }
  return String(url);
}

export default function AdminModulePage({
  title,
  description,
  endpoint,
  columns,
  fields,
  allowCreate = true,          // ← NEW
}: {
  title: string;
  description: string;
  endpoint: string;
  columns: Column<any>[];
  fields?: FieldConfig[];
  allowCreate?: boolean;       // ← NEW
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await api.get<unknown>(endpoint);
      setRows(extractRows<Row>(result));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  async function handleDelete() {
    if (!deleting) return;
    const id = rowId(deleting);
    if (!id) {
      setDeleting(null);
      return;
    }
    setDeletingBusy(true);
    try {
      await api.delete(`${endpoint}/${id}`);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    } finally {
      setDeletingBusy(false);
    }
  }

  const canEdit = Boolean(fields && fields.length > 0);
  const canCreate = allowCreate && canEdit;   // ← NEW

  const tableColumns: Column<any>[] = canEdit
    ? [
        ...columns,
        {
          key: "__actions",
          header: "Actions",
          render: (row: Row) => (
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setEditing(row)}
              >
                Edit
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => setDeleting(row)}
              >
                Delete
              </button>
            </div>
          ),
        },
      ]
    : columns;

  return (
    <div className="admin-page">
      <PageHeader title={title} description={description} />

      {error && <p className="admin-form-error" role="alert">{error}</p>}

      {canCreate && (                                    // ← was: canEdit
        <div className="admin-toolbar" style={{ justifyContent: "flex-end" }}>
          <button
            type="button"
            className="admin-btn admin-btn-accent"
            onClick={() => setCreating(true)}
          >
            New record
          </button>
        </div>
      )}

      <DataTable columns={tableColumns} rows={rows} loading={loading} />

      {creating && fields && canCreate && (              // ← was: creating && fields
        <EditModal
          title={`New ${title.replace(/s$/, "")}`}
          fields={fields}
          initial={null}
          saving={saving}
          onClose={() => setCreating(false)}
          onSave={async (values) => {
            setSaving(true);
            try {
              await api.post(endpoint, values);
              setCreating(false);
              await load();
            } catch (err) {
              setError(err instanceof ApiError ? err.message : "Save failed.");
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editing && fields && (
        <EditModal
          title={`Edit ${title.replace(/s$/, "")}`}
          fields={fields}
          initial={editing}
          saving={saving}
          onClose={() => setEditing(null)}
          onSave={async (values) => {
            setSaving(true);
            try {
              await api.patch(`${endpoint}/${rowId(editing)}`, values);
              setEditing(null);
              await load();
            } catch (err) {
              setError(err instanceof ApiError ? err.message : "Save failed.");
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {deleting && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete this record?</h2>
            </div>
            <div className="admin-modal-body">
              <p className="admin-page-description">
                This action cannot be undone.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setDeleting(null)}
                disabled={deletingBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
                disabled={deletingBusy}
              >
                {deletingBusy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EditModal({
  title,
  fields,
  initial,
  saving,
  onClose,
  onSave,
}: {
  title: string;
  fields: FieldConfig[];
  initial: Row | null;
  saving: boolean;
  onClose: () => void;
  onSave: (values: Record<string, unknown>) => void;
}) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    if (!initial) return emptyValues(fields);
    // <input type="date"> needs YYYY-MM-DD; the API returns ISO timestamps.
    // Password fields always start empty (never prefilled).
    const v: Record<string, unknown> = { ...initial };
    for (const f of fields) {
      if (f.type === "date" && typeof v[f.name] === "string") {
        v[f.name] = String(v[f.name]).slice(0, 10);
      }
      if (f.type === "password") v[f.name] = "";
    }
    return v;
  });
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  function setValue(name: string, value: unknown) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const v = values[f.name];
      if (f.required && (v === "" || v == null)) {
        setFieldError(`${f.label} is required.`);
        return;
      }
      if (v !== "" && v != null) payload[f.name] = v;
    }
    setFieldError(null);
    onSave(payload);
  }

  async function handleFilePicked(field: FieldConfig, file: File) {
    setUploadingField(field.name);
    setFieldError(null);
    try {
      const url = await uploadImage(
        field.uploadEndpoint ?? "/admin/gallery/upload",
        file
      );
      setValue(field.name, url);
    } catch (err) {
      setFieldError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploadingField(null);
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
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        );
      case "checkbox":
        return (
          <input
            id={field.name}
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
      case "image": {
        const isUploading = uploadingField === field.name;
        return (
          <div>
            {v ? (
              <div style={{ marginBottom: 10 }}>
                <img
                  src={String(v)}
                  alt=""
                  style={{
                    maxWidth: 220,
                    maxHeight: 160,
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    display: "block",
                    objectFit: "cover",
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  style={{ marginTop: 8 }}
                  onClick={() => setValue(field.name, "")}
                  disabled={isUploading}
                >
                  Remove image
                </button>
              </div>
            ) : null}

            <label
              className="admin-btn admin-btn-accent"
              style={{ display: "inline-flex", cursor: isUploading ? "wait" : "pointer" }}
            >
              {isUploading ? "Uploading…" : v ? "Replace image" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={isUploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFilePicked(field, file);
                  e.target.value = "";
                }}
              />
            </label>

            <input
              {...common}
              type="text"
              placeholder="…or paste an image URL"
              value={String(v ?? "")}
              onChange={(e) => setValue(field.name, e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>
        );
      }
      case "password":
        return (
          <input
            {...common}
            type="password"
            autoComplete="new-password"
            value={String(v ?? "")}
            placeholder={field.placeholder}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        );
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
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">{title}</h2>
        </div>
        <form className="admin-modal-body admin-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div className="admin-form-group" key={field.name}>
              <label className="admin-form-label" htmlFor={field.name}>
                {field.label}{field.required ? " *" : ""}
              </label>
              {renderField(field)}
              {field.help && <p className="admin-form-help">{field.help}</p>}
            </div>
          ))}
          {fieldError && (
            <p className="admin-form-error" role="alert">{fieldError}</p>
          )}
          <div className="admin-modal-footer" style={{ padding: 0 }}>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={onClose}
              disabled={saving || uploadingField !== null}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving || uploadingField !== null}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}