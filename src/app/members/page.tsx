"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";

interface Member {
  _id: string;
  membershipNo?: string;
  fullName: string;
  state?: string;
  district?: string;
  block?: string;
  membershipType?: string;
  joinedAt?: string;
  photoUrl?: string;
}

// 1. The actual content is separated into its own component
function MembersContent() {
  const searchParams = useSearchParams();
  const initialState = searchParams.get("state") || "";

  const [rows, setRows] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  const [state, setState] = useState(initialState);
  const [district, setDistrict] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageTitle = state ? `${state} State Members` : "All Members";
  const pageSubtitle = state 
    ? `Search and filter members from ${state}` 
    : "Search and filter the national member directory";

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set("q", q);
      if (state) qs.set("state", state);
      if (district) qs.set("district", district);
      
      const res = await fetch(`/api/members?${qs}`, { credentials: "include" });
      const json = await res.json();
      
      if (json.success) {
        setRows(json.data);
      } else {
        setError(json.error ?? "Failed to load members");
      }
    } catch { 
      setError("Network error"); 
    } finally { 
      setLoading(false); 
    }
  }

  useEffect(() => { 
    load(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <div>
      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        action={
          <button 
            onClick={load} 
            disabled={loading}
            style={{
              display: "flex", gap: 8, alignItems: "center",
              padding: "10px 16px", borderRadius: 8,
              background: "#0f172a", color: "#fff", border: 0,
              cursor: loading ? "wait" : "pointer", fontSize: 14,
            }}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        }
      />

      {error && (
        <div style={{ 
          background: "#fee2e2", color: "#991b1b", padding: 12,
          borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 
        }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <form 
        onSubmit={(e) => { e.preventDefault(); load(); }}
        style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}
      >
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search size={16} style={{ position: "absolute", top: 12, left: 12, color: "#94a3b8" }} />
          <input 
            value={q} 
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or membership no."
            style={{ 
              width: "100%", padding: "10px 12px 10px 36px",
              borderRadius: 8, border: "1px solid #e5e7eb",
              fontSize: 14, boxSizing: "border-box" 
            }} 
          />
        </div>
        
        <input 
          value={state} 
          onChange={(e) => setState(e.target.value)}
          placeholder="State" 
          style={{ 
            padding: "10px 12px", borderRadius: 8,
            border: "1px solid #e5e7eb", fontSize: 14 
          }} 
        />
        
        <input 
          value={district} 
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="District" 
          style={{ 
            padding: "10px 12px", borderRadius: 8,
            border: "1px solid #e5e7eb", fontSize: 14 
          }} 
        />
        
        <button 
          type="submit" 
          style={{
            padding: "10px 16px", borderRadius: 8, background: "#0f172a",
            color: "#fff", border: 0, cursor: "pointer", fontSize: 14,
          }}
        >
          Search
        </button>
      </form>

      <DataTable<Member>
        rowKey={(r) => r._id}
        rows={rows}
        loading={loading}
        empty="No members found"
        columns={[
          { key: "membershipNo", label: "Membership No.", render: (r) => r.membershipNo ?? "—" },
          { key: "fullName", label: "Name", render: (r) => <strong>{r.fullName}</strong> },
          { key: "state", label: "State", render: (r) => r.state ?? "—" },
          { key: "district", label: "District", render: (r) => r.district ?? "—" },
          { key: "membershipType", label: "Type", render: (r) => r.membershipType ?? "—" },
          { key: "joinedAt", label: "Joined", render: (r) => r.joinedAt ? new Date(r.joinedAt).toLocaleDateString("en-IN") : "—" },
        ]}
      />
    </div>
  );
}

// 2. The default export wraps the content in Suspense
export default function MembersPage() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "100px" }}>
        <Loader2 className="animate-spin" size={32} />
      </div>
    }>
      <MembersContent />
    </Suspense>
  );
}