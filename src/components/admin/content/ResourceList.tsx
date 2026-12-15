// src/components/admin/content/ResourceList.tsx
"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { ResourceConfig } from "@/lib/resources";
import ResourceForm from "./ResourceForm";
import ConfirmDialog from "./ConfirmDialog";

interface Row extends Record<string, unknown> {
  id?: string;
  _id?: string;
}

interface ResourceListProps {
  resource: ResourceConfig;
}

function rowId(row: Row): string {
  return String(row.id ?? row._id ?? "");
}

function formatCell(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ResourceList({ resource }: ResourceListProps) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setListError(null);
    try {
      // ⚠️ VERIFY list response shape — assumed { data: [...] } or [...]
      const res = await api.get<unknown>(resource.path);
      let list: Row[] = [];
      if (Array.isArray(res)) list = res as Row[];
      else if (res && typeof res === "object" && Array.isArray((res as any).data)) {
        list = (res as any).data as Row[];
      } else if (
        res &&
        typeof res === "object" &&
        Array.isArray((res as any).items)
      ) {
        list = (res as any).items as Row[];
      }
      setRows(list);
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource.key]);

  async function handleDelete() {
    if (!deleting) return;
    const id = rowId(deleting);
    if (!id) {
      setDeleting(null);
      return;
    }
    setDeleteBusy(true);
    try {
      await api.delete(`${resource.path}/${id}`);
      setDeleting(null);
      await load();
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">{resource.labelPlural}</h1>
          <p className="admin-page-description">
            Manage {resource.labelPlural.toLowerCase()}.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-accent"
          onClick={() => setCreating(true)}
        >
          New {resource.labelSingular}
        </button>
      </div>

      <div className="admin-card">
        {loading ? (
          <div className="admin-loading-state">
            <div className="admin-spinner" />
            <p>Loading…</p>
          </div>
        ) : listError ? (
          <div className="admin-empty-state">
            <h3>Could not load</h3>
            <p>{listError}</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No {resource.labelPlural.toLowerCase()} yet</h3>
            <p>Click “New {resource.labelSingular}” to create the first one.</p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  {resource.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={rowId(row) || JSON.stringify(row)}>
                    {resource.columns.map((c) => (
                      <td key={c}>{formatCell(row[c])}</td>
                    ))}
                    <td>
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {creating && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                New {resource.labelSingular}
              </h2>
            </div>
            <div className="admin-modal-body">
              <ResourceForm
                resource={resource}
                onSaved={() => {
                  setCreating(false);
                  load();
                }}
                onCancel={() => setCreating(false)}
              />
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                Edit {resource.labelSingular}
              </h2>
            </div>
            <div className="admin-modal-body">
              <ResourceForm
                resource={resource}
                initial={editing}
                onSaved={() => {
                  setEditing(null);
                  load();
                }}
                onCancel={() => setEditing(null)}
              />
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${resource.labelSingular}?`}
          message="This action cannot be undone."
          busy={deleteBusy}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}