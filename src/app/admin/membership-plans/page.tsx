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

const columns: Column<Row>[] = [
  { key: "name", header: "Name" },
  { key: "slug", header: "Slug" },
  {
    key: "amount",
    header: "Amount",
    render: (row) => `₹${(row as Record<string, unknown>).amount ?? "—"}`,
  },
  {
    key: "validityDays",
    header: "Validity",
    render: (row) => {
      const d = (row as Record<string, unknown>).validityDays;
      return d === null || d === undefined ? "Lifetime" : `${d} days`;
    },
  },
  {
    key: "isActive",
    header: "Status",
    render: (row) => {
      const active = (row as Record<string, unknown>).isActive;
      return (
        <span
          className={`admin-badge ${active ? "admin-badge-success" : "admin-badge-neutral"}`}
        >
          {active ? "Active" : "Inactive"}
        </span>
      );
    },
  },
  {
    key: "benefits",
    header: "Benefits",
    render: (row) => {
      const b = (row as Record<string, unknown>).benefits;
      return Array.isArray(b) ? `${b.length}` : "0";
    },
  },
];

// ⚠️ These fields match the MembershipPlan model exactly:
// name, slug, amount, currency, description, benefits, validityDays, isActive
const fields: FieldConfig[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "slug", label: "Slug", type: "text", required: true },
  { name: "amount", label: "Amount (₹)", type: "number", required: true },
  { name: "currency", label: "Currency", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  {
    name: "validityDays",
    label: "Validity (days) — leave blank for lifetime",
    type: "number",
  },
  {
    name: "isActive",
    label: "Active",
    type: "checkbox",
  },
  // NOTE: benefits (array) is not supported by the generic form.
  // Edit those via the raw API or a future custom form.
];

export default function MembershipPlansPage() {
  return (
    <AdminModulePage
      title="Membership Plans"
      description="Manage membership tiers, pricing, and validity."
      endpoint="/admin/membership-plans"
      columns={columns}
      fields={fields}
    />
  );
}