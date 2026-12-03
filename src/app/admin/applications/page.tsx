"use client";

import { useEffect, useState } from "react";
import { Check, X, AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import Toast from "@/components/admin/Toast";

interface App {
  _id: string;
  applicationNo: string;
  fullName: string;
  email: string;
  phone: string;
  state: string;
  district: string;
  block?: string;
  membershipType?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

const pill = (s: string) => {
  const c = s === "APPROVED"
    ? { bg: "#dcfce7", fg: "#166534" }
    : s === "PENDING"
      ? { bg: "#fef3c7", fg: "#92400e" }
      : { bg: "#fee2e2", fg: "#991b1b" };
  return <span style={{ background: c.bg, color: c.fg, padding: "3px 10px",
                        borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{s}</span>;
};

export default function ApplicationsPage() {
  const [rows, setRows] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/applications", { credentials: "include" });
      const json = await res.json();
      if (json.success) setRows(json.data);
      else setError(json.error ?? "Failed to load");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function review(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, reviewNote: "" }),
      });
      const json = await res.json();
      if (!json.success) {
        setToast({ msg: json.error ?? "Failed to update", tone: "error" });
      } else {
        setToast({ msg: `Application ${status.toLowerCase()}`, tone: "success" });
        setRows((r) => r.map((x) => x._id === id ? { ...x, status } : x));
      }
    } catch {
      setToast({ msg: "Network error", tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader title="Membership Applications"
                  subtitle="Review pending applications" />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <DataTable<App>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No applications"
        columns={[
          { key: "applicationNo", label: "App No.", render: (r) => <code style={{ fontSize: 12 }}>{r.applicationNo}</code> },
          { key: "fullName", label: "Applicant", render: (r) => (
              <div><strong>{r.fullName}</strong><br />
                   <small style={{ color: "#64748b" }}>{r.email} · {r.phone}</small></div>
            )},
          { key: "region", label: "Region",
            render: (r) => [r.block, r.district, r.state].filter(Boolean).join(", ") },
          { key: "status", label: "Status", render: (r) => pill(r.status) },
          { key: "actions", label: "Actions", render: (r) =>
              r.status === "PENDING" ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => review(r._id, "APPROVED")}
                          disabled={busyId === r._id}
                          style={{ padding: "6px 10px", borderRadius: 6, border: 0,
                                   background: "#16a34a", color: "#fff",
                                   cursor: "pointer", fontSize: 12,
                                   display: "flex", gap: 4, alignItems: "center" }}>
                    <Check size={14} /> Approve
                  </button>
                  <button onClick={() => review(r._id, "REJECTED")}
                          disabled={busyId === r._id}
                          style={{ padding: "6px 10px", borderRadius: 6, border: 0,
                                   background: "#dc2626", color: "#fff",
                                   cursor: "pointer", fontSize: 12,
                                   display: "flex", gap: 4, alignItems: "center" }}>
                    <X size={14} /> Reject
                  </button>
                </div>
              ) : (
                <span style={{ fontSize: 12, color: "#64748b" }}>—</span>
              )},
        ]}
      />

      <Toast message={toast?.msg ?? null} tone={toast?.tone}
             onClose={() => setToast(null)} />
    </div>
  );
}