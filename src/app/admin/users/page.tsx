"use client";

import { useEffect, useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Toast from "@/components/admin/Toast";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

const ROLES = ["NATIONAL_ADMIN", "STATE_ADMIN", "DISTRICT_ADMIN", "BLOCK_ADMIN"];

export default function UsersPage() {
  const [rows, setRows] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", role: "STATE_ADMIN",
    scopeLevel: "STATE", scopeId: "",
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      const json = await res.json();
      if (json.success) setRows(json.data);
      else setError(json.error ?? "Failed to load");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function create() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) setToast({ msg: json.error ?? "Create failed", tone: "error" });
      else {
        setToast({ msg: "Admin created", tone: "success" });
        setShowForm(false);
        setForm({ name: "", email: "", password: "", role: "STATE_ADMIN",
                  scopeLevel: "STATE", scopeId: "" });
        load();
      }
    } catch { setToast({ msg: "Network error", tone: "error" }); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Admin Users" subtitle="Manage administrative accounts"
        action={
          <button onClick={() => setShowForm(true)} style={{
            display: "flex", gap: 8, alignItems: "center",
            padding: "10px 16px", borderRadius: 8,
            background: "#0f172a", color: "#fff", border: 0,
            cursor: "pointer", fontSize: 14,
          }}><Plus size={16} /> New Admin</button>
        }
      />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <DataTable<User>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No admin users yet"
        columns={[
          { key: "name", label: "Name", render: (r) => <strong>{r.name}</strong> },
          { key: "email", label: "Email" },
          { key: "role", label: "Role" },
          { key: "isActive", label: "Status", render: (r) =>
              <span style={{
                background: r.isActive ? "#dcfce7" : "#fee2e2",
                color: r.isActive ? "#166534" : "#991b1b",
                padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600,
              }}>{r.isActive ? "ACTIVE" : "INACTIVE"}</span> },
          { key: "createdAt", label: "Created",
            render: (r) => new Date(r.createdAt).toLocaleDateString("en-IN") },
        ]}
      />

      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
          zIndex: 80, display: "flex", alignItems: "center",
          justifyContent: "center", padding: 16,
        }}>
          <div style={{ background: "#fff", borderRadius: 12, maxWidth: 480,
                        width: "100%", padding: 24 }}>
            <h2 style={{ marginTop: 0 }}>New Admin User</h2>
            {(["name", "email", "password", "scopeId"] as const).map((f) => (
              <div key={f} style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4,
                                textTransform: "capitalize" }}>
                  {f === "scopeId" ? "Scope ID (state/district code)" : f}
                </label>
                <input type={f === "password" ? "password" : "text"}
                       value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                       style={{ width: "100%", padding: 10, borderRadius: 8,
                                border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Scope Level</label>
                <select value={form.scopeLevel}
                        onChange={(e) => setForm({ ...form, scopeLevel: e.target.value })}
                        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                  <option value="STATE">STATE</option>
                  <option value="DISTRICT">DISTRICT</option>
                  <option value="BLOCK">BLOCK</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowForm(false)} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8,
                               border: "1px solid #e5e7eb", background: "#fff",
                               cursor: "pointer" }}>Cancel</button>
              <button onClick={create} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8, border: 0,
                               background: "#0f172a", color: "#fff",
                               cursor: busy ? "wait" : "pointer" }}>
                {busy ? "Creating…" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />
    </div>
  );
}