"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Toast from "@/components/admin/Toast";

interface Notice {
  _id: string;
  title: string;
  category: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishAt?: string;
  createdAt: string;
}

const pill = (s: string) => {
  const c = s === "PUBLISHED" ? { bg: "#dcfce7", fg: "#166534" }
    : s === "DRAFT" ? { bg: "#fef3c7", fg: "#92400e" }
    : { bg: "#f1f5f9", fg: "#475569" };
  return <span style={{ background: c.bg, color: c.fg, padding: "3px 10px",
                        borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{s}</span>;
};

const emptyForm = {
  title: "", summary: "", content: "",
  category: "NOTICE", status: "DRAFT", publishAt: "",
};

export default function NoticesPage() {
  const [rows, setRows] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/notices?admin=true", { credentials: "include" });
      const json = await res.json();
      if (json.success) setRows(json.data);
      else setError(json.error ?? "Failed to load");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(n: Notice) {
    setEditingId(n._id);
    setForm({
      title: n.title, summary: "", content: "",
      category: n.category, status: n.status,
      publishAt: n.publishAt?.slice(0, 16) ?? "",
    });
    setShowForm(true);
  }

  async function save() {
    setBusy(true);
    try {
      const isEdit = !!editingId;
      const body: Record<string, unknown> = {
        title: form.title,
        content: form.content,
        category: form.category,
        status: form.status,
      };
      if (form.summary) body.summary = form.summary;
      if (form.publishAt) body.publishAt = new Date(form.publishAt).toISOString();

      const res = await fetch(
        isEdit ? `/api/notices/${editingId}` : "/api/notices",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        },
      );
      const json = await res.json();
      if (!json.success) {
        setToast({ msg: json.error ?? "Save failed", tone: "error" });
      } else {
        setToast({ msg: isEdit ? "Notice updated" : "Notice created", tone: "success" });
        setShowForm(false);
        load();
      }
    } catch { setToast({ msg: "Network error", tone: "error" }); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!confirm("Delete this notice?")) return;
    try {
      const res = await fetch(`/api/notices/${id}`, { method: "DELETE", credentials: "include" });
      const json = await res.json();
      if (json.success) {
        setToast({ msg: "Notice deleted", tone: "success" });
        setRows((r) => r.filter((x) => x._id !== id));
      } else setToast({ msg: json.error ?? "Delete failed", tone: "error" });
    } catch { setToast({ msg: "Network error", tone: "error" }); }
  }

  return (
    <div>
      <PageHeader
        title="Notices"
        subtitle="Create and manage notices, circulars, and events"
        action={
          <button onClick={openCreate} style={{
            display: "flex", gap: 8, alignItems: "center",
            padding: "10px 16px", borderRadius: 8,
            background: "#0f172a", color: "#fff", border: 0,
            cursor: "pointer", fontSize: 14,
          }}><Plus size={16} /> New Notice</button>
        }
      />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <DataTable<Notice>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No notices yet"
        columns={[
          { key: "title", label: "Title", render: (r) => <strong>{r.title}</strong> },
          { key: "category", label: "Category" },
          { key: "status", label: "Status", render: (r) => pill(r.status) },
          { key: "publishAt", label: "Publish At",
            render: (r) => r.publishAt ? new Date(r.publishAt).toLocaleDateString("en-IN") : "—" },
          { key: "actions", label: "", render: (r) => (
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <button onClick={() => openEdit(r)}
                        style={{ background: "transparent", border: "1px solid #e5e7eb",
                                 borderRadius: 6, padding: 6, cursor: "pointer" }}>
                  <Pencil size={14} />
                </button>
                <button onClick={() => remove(r._id)}
                        style={{ background: "transparent", border: "1px solid #fecaca",
                                 borderRadius: 6, padding: 6, color: "#dc2626", cursor: "pointer" }}>
                  <Trash2 size={14} />
                </button>
              </div>
            )},
        ]}
      />

      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
          zIndex: 80, display: "flex", alignItems: "center",
          justifyContent: "center", padding: 16,
        }}>
          <div style={{ background: "#fff", borderRadius: 12,
                        maxWidth: 560, width: "100%", maxHeight: "90vh",
                        overflowY: "auto", padding: 24 }}>
            <h2 style={{ marginTop: 0 }}>{editingId ? "Edit" : "New"} Notice</h2>
            {(["title", "summary", "content"] as const).map((f) => (
              <div key={f} style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4,
                                textTransform: "capitalize" }}>{f}</label>
                {f === "content" ? (
                  <textarea value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                            rows={6} style={{ width: "100%", padding: 10, borderRadius: 8,
                                              border: "1px solid #e5e7eb", fontSize: 14,
                                              boxSizing: "border-box" }} />
                ) : (
                  <input value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                         style={{ width: "100%", padding: 10, borderRadius: 8,
                                  border: "1px solid #e5e7eb", fontSize: 14,
                                  boxSizing: "border-box" }} />
                )}
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                  <option value="NOTICE">NOTICE</option>
                  <option value="CIRCULAR">CIRCULAR</option>
                  <option value="EVENT">EVENT</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Publish At</label>
              <input type="datetime-local" value={form.publishAt}
                     onChange={(e) => setForm({ ...form, publishAt: e.target.value })}
                     style={{ width: "100%", padding: 10, borderRadius: 8,
                              border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowForm(false)} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8,
                               border: "1px solid #e5e7eb", background: "#fff",
                               cursor: "pointer" }}>Cancel</button>
              <button onClick={save} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8, border: 0,
                               background: "#0f172a", color: "#fff",
                               cursor: busy ? "wait" : "pointer" }}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast?.msg ?? null} tone={toast?.tone}
             onClose={() => setToast(null)} />
    </div>
  );
}