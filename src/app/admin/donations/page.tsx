"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";

interface Don {
  _id: string;
  donorName: string;
  email?: string;
  phone?: string;
  amount: number;
  currency: string;
  status: string;
  paymentProvider?: string;
  receiptNo?: string;
  createdAt: string;
}

const rupee = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR",
                                   maximumFractionDigits: 0 }).format(n);

const pill = (s: string) => {
  const c = s === "SUCCESS" ? { bg: "#dcfce7", fg: "#166534" }
    : s === "PENDING" || s === "INITIATED" ? { bg: "#fef3c7", fg: "#92400e" }
    : s === "REFUNDED" ? { bg: "#f3e8ff", fg: "#6b21a8" }
    : { bg: "#fee2e2", fg: "#991b1b" };
  return <span style={{ background: c.bg, color: c.fg, padding: "3px 10px",
                        borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{s}</span>;
};

export default function DonationsPage() {
  const [rows, setRows] = useState<Don[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/donations", { credentials: "include" });
        const json = await res.json();
        if (json.success) setRows(json.data);
        else setError(json.error ?? "Failed to load");
      } catch { setError("Network error"); }
      finally { setLoading(false); }
    })();
  }, []);

  const total = rows.filter(r => r.status === "SUCCESS")
                    .reduce((s, r) => s + r.amount, 0);

  return (
    <div>
      <PageHeader title="Donations"
                  subtitle={`Total verified: ${rupee(total)} · ${rows.length} records`} />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <DataTable<Don>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No donations yet"
        columns={[
          { key: "receiptNo", label: "Receipt", render: (r) => r.receiptNo ?? r._id.slice(-6) },
          { key: "donorName", label: "Donor", render: (r) => <strong>{r.donorName}</strong> },
          { key: "email", label: "Contact", render: (r) => r.email ?? r.phone ?? "—" },
          { key: "amount", label: "Amount", render: (r) => <strong>{rupee(r.amount)}</strong> },
          { key: "paymentProvider", label: "Provider", render: (r) => r.paymentProvider ?? "—" },
          { key: "status", label: "Status", render: (r) => pill(r.status) },
          { key: "createdAt", label: "Date",
            render: (r) => new Date(r.createdAt).toLocaleDateString("en-IN") },
        ]}
      />
    </div>
  );
}