"use client";

import AdminModulePage, {
  type FieldConfig,
} from "@/components/admin/AdminModulePage";
import type { Column } from "@/components/admin/DataTable";

interface Row {
  _id?: string;
  id?: string;
  [key: string]: unknown;
}

// Role catalog — keep in sync with backend/src/constants/orgRoles.js
const ORG_ROLES: { value: string; label: string; level: string }[] = [
  { value: "national-president",         label: "राष्ट्रीय अध्यक्ष",            level: "National" },
  { value: "national-working-president", label: "कार्यकारी अध्यक्ष",            level: "National" },
  { value: "national-vice-president",    label: "राष्ट्रीय उपाध्यक्ष",          level: "National" },
  { value: "national-general-secretary", label: "राष्ट्रीय महामंत्री",          level: "National" },
  { value: "national-treasurer",         label: "राष्ट्रीय कोषाध्यक्ष",         level: "National" },
  { value: "national-executive",         label: "राष्ट्रीय कार्यकारिणी सदस्य",  level: "National" },
  { value: "state-president",            label: "प्रदेश अध्यक्ष",               level: "State" },
  { value: "state-vice-president",       label: "प्रदेश उपाध्यक्ष",             level: "State" },
  { value: "state-general-secretary",    label: "प्रदेश महामंत्री",             level: "State" },
  { value: "state-treasurer",            label: "प्रदेश कोषाध्यक्ष",            level: "State" },
  { value: "district-president",         label: "जिला अध्यक्ष",                 level: "District" },
  { value: "district-vice-president",    label: "जिला उपाध्यक्ष",               level: "District" },
  { value: "district-general-secretary", label: "जिला महामंत्री",                level: "District" },
  { value: "block-president",            label: "ब्लॉक अध्यक्ष",                level: "Block" },
  { value: "block-vice-president",       label: "ब्लॉक उपाध्यक्ष",              level: "Block" },
];

const LEVEL_BADGE: Record<string, string> = {
  National: "admin-badge-warning",
  State: "admin-badge-info",
  District: "admin-badge-neutral",
  Block: "admin-badge-neutral",
};

const columns: Column<Row>[] = [
  { key: "memberNo", header: "Member No" },
  { key: "name", header: "Name" },
  { key: "email", header: "Email" },
  { key: "phone", header: "Phone" },
  {
    key: "planName",
    header: "Plan",
    render: (row) => String((row as Record<string, unknown>).planName ?? "—"),
  },
  {
    key: "level",
    header: "Level",
    render: (row) => {
      const l = String((row as Record<string, unknown>).level ?? "—");
      if (l === "—") return l;
      return (
        <span className={`admin-badge ${LEVEL_BADGE[l] ?? "admin-badge-neutral"}`}>
          {l}
        </span>
      );
    },
  },
  {
    key: "roleLabel",
    header: "Role",
    render: (row) => {
      const r = row as Record<string, unknown>;
      const en = String(r.roleLabel ?? r.roleSlug ?? "—");
      const hi = String(r.roleLabelHi ?? "");
      return (
        <div>
          <div>{en}</div>
          {hi ? (
            <div style={{ fontSize: 11, color: "var(--muted)" }}>{hi}</div>
          ) : null}
        </div>
      );
    },
  },
  {
    key: "membershipStatus",
    header: "Membership",
    render: (row) => {
      const s = String(
        (row as Record<string, unknown>).membershipStatus ?? "ACTIVE"
      );
      const cls =
        s === "ACTIVE"
          ? "admin-badge-success"
          : s === "EXPIRED"
          ? "admin-badge-warning"
          : "admin-badge-danger";
      return <span className={`admin-badge ${cls}`}>{s}</span>;
    },
  },
  {
    key: "status",
    header: "Login",
    render: (row) => {
      const s = String((row as Record<string, unknown>).status ?? "active");
      return (
        <span
          className={`admin-badge ${
            s === "active" ? "admin-badge-success" : "admin-badge-neutral"
          }`}
        >
          {s}
        </span>
      );
    },
  },
];

const fields: FieldConfig[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "text", required: true },
  { name: "phone", label: "Phone", type: "text", required: true },
  { name: "state", label: "State", type: "text" },
  { name: "district", label: "District", type: "text" },
  { name: "block", label: "Block / Tehsil", type: "text" },
  { name: "pincode", label: "PIN code", type: "text" },
  { name: "designation", label: "Designation (shown on ID card)", type: "text" },

  // ---- Hierarchy assignment ----
  {
    name: "level",
    label: "Hierarchy level",
    type: "select",
    options: [
      { value: "National", label: "National" },
      { value: "State", label: "State" },
      { value: "District", label: "District" },
      { value: "Block", label: "Block" },
    ],
  },
  {
    name: "roleSlug",
    label: "Role (from hierarchy)",
    type: "select",
    options: ORG_ROLES.map((r) => ({
      value: r.value,
      label: `${r.label} (${r.level})`,
    })),
    help: "Role label/order are stamped by the backend from the catalog.",
  },
  {
    name: "approvalStatus",
    label: "Approval",
    type: "select",
    options: [
      { value: "PENDING", label: "Pending" },
      { value: "APPROVED", label: "Approved" },
      { value: "REJECTED", label: "Rejected" },
    ],
  },

  // ---- Status ----
  {
    name: "status",
    label: "Login Status",
    type: "select",
    options: [
      { value: "active", label: "Active (can log in)" },
      { value: "inactive", label: "Inactive (can log in, sees notice)" },
      { value: "blocked", label: "Blocked (login blocked)" },
    ],
  },
  {
    name: "membershipStatus",
    label: "Membership Status",
    type: "select",
    options: [
      { value: "ACTIVE", label: "Active" },
      { value: "EXPIRED", label: "Expired" },
      { value: "SUSPENDED", label: "Suspended" },
    ],
  },

  // ---- Plan / validity ----
  {
    name: "planName",
    label: "Plan name (display)",
    type: "text",
    help: "Free-text label shown to the member. Use Membership Plans page to change pricing/benefits.",
  },
  { name: "validFrom", label: "Valid from", type: "date" },
  { name: "validUntil", label: "Valid until (blank = lifetime)", type: "date" },
];

export default function MembersPage() {
  return (
    <AdminModulePage
      title="Members"
      description="View and manage approved member records, hierarchy role, and login/membership status. Members are created by approving applications from the Applications page."
      endpoint="/admin/members"
      columns={columns}
      fields={fields}
      allowCreate={false}
    />
  );
}