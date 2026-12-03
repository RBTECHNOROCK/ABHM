"use client";

import { useEffect, useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Toast from "@/components/admin/Toast";

interface Movement {
  _id: string;
  title: string;
  description: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  status: "UPCOMING" | "ONGOING" | "COMPLETED" | "DRAFT";
  createdAt: string;
}

const pill = (s: string) => {
  const c = s === "COMPLETED" ? { bg: "#dcfce7", fg: "#166534" }
    : s === "ONGOING" ? { bg: "#dbeafe", fg: "#1e40af" }
    : s === "UPCOMING" ? { bg: "#fef3c7", fg: "#92400e" }
    : { bg: "#f1f5f9", fg: "#475569" };
  return <span style={{ background: c.bg, color: c.fg, padding: "3px 10px",
                        borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{s}</span>;
};

export default function MovementsPage() {
  const [rows, setRows] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", location: "",
    startDate: "", endDate: "", status: "UPCOMING",
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/movements", { credentials: "include" });
      const json = await res.json();
      if (json.success) setRows(json.data);
      else setError(json.error ?? "Failed to load");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        title: form.title, description: form.description, status: form.status,
      };
      if (form.location) body.location = form.location;
      if (form.startDate) body.startDate = new Date(form.startDate).toISOString();
      if (form.endDate) body.endDate = new Date(form.endDate).toISOString();

      const res = await fetch("/api/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) setToast({ msg: json.error ?? "Save failed", tone: "error" });
      else {
        setToast({ msg: "Movement created", tone: "success" });
        setShowForm(false);
        setForm({ title: "", description: "", location: "",
                  startDate: "", endDate: "", status: "UPCOMING" });
        load();
      }
    } catch { setToast({ msg: "Network error", tone: "error" }); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Movements" subtitle="Track public movements and campaigns"
        action={
          <button onClick={() => setShowForm(true)} style={{
            display: "flex", gap: 8, alignItems: "center",
            padding: "10px 16px", borderRadius: 8,
            background: "#0f172a", color: "#fff", border: 0,
            cursor: "pointer", fontSize: 14,
          }}><Plus size={16} /> New Movement</button>
        }
      />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <DataTable<Movement>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No movements yet"
        columns={[
          { key: "title", label: "Title", render: (r) => <strong>{r.title}</strong> },
          { key: "location", label: "Location", render: (r) => r.location ?? "—" },
          { key: "startDate", label: "Start",
            render: (r) => r.startDate ? new Date(r.startDate).toLocaleDateString("en-IN") : "—" },
          { key: "status", label: "Status", render: (r) => pill(r.status) },
        ]}
      />

      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
          zIndex: 80, display: "flex", alignItems: "center",
          justifyContent: "center", padding: 16,
        }}>
          <div style={{ background: "#fff", borderRadius: 12, maxWidth: 520,
                        width: "100%", maxHeight: "90vh", overflowY: "auto",
                        padding: 24 }}>
            <h2 style={{ marginTop: 0 }}>New Movement</h2>
            {(["title", "description", "location"] as const).map((f) => (
              <div key={f} style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4,
                                textTransform: "capitalize" }}>{f}</label>
                {f === "description" ? (
                  <textarea value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                            rows={4} style={{ width: "100%", padding: 10, borderRadius: 8,
                                              border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
                ) : (
                  <input value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                         style={{ width: "100%", padding: 10, borderRadius: 8,
                                  border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
                )}
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Start Date</label>
                <input type="datetime-local" value={form.startDate}
                       onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                       style={{ width: "100%", padding: 10, borderRadius: 8,
                                border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>End Date</label>
                <input type="datetime-local" value={form.endDate}
                       onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                       style={{ width: "100%", padding: 10, borderRadius: 8,
                                border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                      style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                <option value="UPCOMING">UPCOMING</option>
                <option value="ONGOING">ONGOING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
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