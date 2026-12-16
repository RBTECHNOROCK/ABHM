"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer, Eye, CreditCard, Users, UserCog } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api, ApiError } from "@/lib/api";
import IDCardPrintable from "./IDCardPrintable";

interface MemberRow extends Record<string, unknown> {
  _id?: string;
  id?: string;
  name?: string;
  nameHi?: string;
  email?: string;
  phone?: string;
  memberNo?: string;
  planName?: string;
  membershipStatus?: string;
  status?: string;
  designation?: string;
  district?: string;
  state?: string;
  validFrom?: string;
  validUntil?: string;
  photoUrl?: string;
  photoPublicId?: string;
  level?: string;
  role?: string;
  roleHi?: string;
  location?: string;
  locationHi?: string;
}

interface DisplayCardData {
  id: string;
  cardNo: string;
  name: string;
  designation: string;
  district: string;
  state: string;
  mobile: string;
  issueDate: string;
  validUntil: string;
  photoUrl?: string;
  level?: string;
  isOrgRole: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

function formatDateForCard(d: string | undefined | null): string {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function extractRows(response: any): MemberRow[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

export default function IDCardsPage() {
  const [tab, setTab] = useState<"members" | "org">("members");
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [orgMembers, setOrgMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewing, setPreviewing] = useState<DisplayCardData | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [memRes, orgRes] = await Promise.all([
        api.get<unknown>("/admin/members"),
        api.get<unknown>("/admin/organizational-members"),
      ]);
      setMembers(extractRows(memRes));
      setOrgMembers(extractRows(orgRes));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function memberToCard(m: MemberRow): DisplayCardData {
    const valid = m.validUntil ? new Date(String(m.validUntil)) : null;
    return {
      id: String(m._id ?? m.id ?? ""),
      cardNo: m.memberNo
        ? `ABHM/BH/${String(m.memberNo).replace(/^ABHM-/, "")}`
        : "ABHM/BH/____",
      name: String(m.name ?? ""),
      designation: m.designation ? String(m.designation) : "सदस्य",
      district: String(m.district ?? ""),
      state: String(m.state ?? ""),
      mobile: String(m.phone ?? ""),
      issueDate: formatDateForCard(m.validFrom || new Date().toISOString()),
      validUntil: valid ? formatDateForCard(valid.toISOString()) : "आजीवन",
      photoUrl: m.photoUrl ? String(m.photoUrl) : undefined,
      level: "Member",
      isOrgRole: false,
    };
  }

  function orgToCard(m: MemberRow): DisplayCardData {
    const loc = String(m.location ?? "");
    return {
      id: String(m._id ?? m.id ?? ""),
      cardNo: `ABHM/BH/ORG-${String(m._id ?? "").slice(-4).toUpperCase()}`,
      name: String(m.name ?? ""),
      designation: String(m.roleHi || m.role || ""),
      district: "",
      state: loc,
      mobile: "",
      issueDate: formatDateForCard(new Date().toISOString()),
      validUntil: "—",
      photoUrl: m.photoUrl ? String(m.photoUrl) : undefined,
      level: String(m.level ?? ""),
      isOrgRole: true,
    };
  }

  const memberColumns: Column<MemberRow>[] = [
    { key: "memberNo", header: "Member No" },
    { key: "name", header: "Name" },
    { key: "phone", header: "Mobile" },
    {
      key: "membershipStatus",
      header: "Status",
      render: (row) => (
        <span
          className={`admin-badge ${
            row.membershipStatus === "ACTIVE"
              ? "admin-badge-success"
              : "admin-badge-warning"
          }`}
        >
          {String(row.membershipStatus ?? "ACTIVE")}
        </span>
      ),
    },
    {
      key: "__actions",
      header: "ID Card",
      render: (row) => (
        <button
          type="button"
          className="admin-btn admin-btn-accent"
          onClick={() => setPreviewing(memberToCard(row))}
          style={{ padding: "5px 10px", fontSize: 12 }}
        >
          <CreditCard size={14} style={{ marginRight: 5 }} />
          Generate ID
        </button>
      ),
    },
  ];

  const orgColumns: Column<MemberRow>[] = [
    { key: "name", header: "Name" },
    {
      key: "role",
      header: "Role",
      render: (row) => String(row.roleHi || row.role || "—"),
    },
    {
      key: "level",
      header: "Level",
      render: (row) => (
        <span className="admin-badge admin-badge-neutral">
          {String(row.level ?? "—")}
        </span>
      ),
    },
    { key: "location", header: "Location" },
    {
      key: "__actions",
      header: "ID Card",
      render: (row) => (
        <button
          type="button"
          className="admin-btn admin-btn-accent"
          onClick={() => setPreviewing(orgToCard(row))}
          style={{ padding: "5px 10px", fontSize: 12 }}
        >
          <CreditCard size={14} style={{ marginRight: 5 }} />
          Generate ID
        </button>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title="ID Cards"
        description="Generate printable ABHM पदाधिकारी पहचान पत्र for members and office bearers."
      />

      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}

      {/* Tab selector */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 20,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <button
          type="button"
          onClick={() => setTab("members")}
          className={`admin-btn ${
            tab === "members" ? "admin-btn-primary" : "admin-btn-outline"
          }`}
        >
          <Users size={15} style={{ marginRight: 6 }} />
          Members ({members.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("org")}
          className={`admin-btn ${
            tab === "org" ? "admin-btn-primary" : "admin-btn-outline"
          }`}
        >
          <UserCog size={15} style={{ marginRight: 6 }} />
          Office Bearers ({orgMembers.length})
        </button>
      </div>

      {tab === "members" ? (
        <DataTable columns={memberColumns} rows={members} loading={loading} />
      ) : (
        <DataTable columns={orgColumns} rows={orgMembers} loading={loading} />
      )}

      {previewing && (
        <IDCardModal
          data={previewing}
          onClose={() => setPreviewing(null)}
        />
      )}
    </div>
  );
}

function IDCardModal({
  data,
  onClose,
}: {
  data: DisplayCardData;
  onClose: () => void;
}) {
  return (
    <div
      className="admin-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="admin-modal"
        style={{ maxWidth: 980, maxHeight: "92vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            <Eye size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
            ID Card Preview — {data.name}
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="admin-btn admin-btn-accent"
              onClick={() => window.print()}
            >
              <Printer size={14} style={{ marginRight: 6 }} />
              Print
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
        <div className="admin-modal-body" style={{ background: "#eef2f7", padding: 24 }}>
          <IDCardPrintable data={data} />
        </div>
      </div>
    </div>
  );
}