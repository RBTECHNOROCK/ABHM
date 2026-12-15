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
  {
    key: "title",
    header: "Title",
    render: (row) => (
      <div>
        <div style={{ fontWeight: 600 }}>{String(row.title ?? "")}</div>
        {row.titleHi ? (
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            {String(row.titleHi)}
          </div>
        ) : null}
      </div>
    ),
  },
  { key: "slug", header: "Slug" },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const s = String(row.status ?? "DRAFT");
      return (
        <span
          className={`admin-badge ${
            s === "PUBLISHED" ? "admin-badge-success" : "admin-badge-neutral"
          }`}
        >
          {s}
        </span>
      );
    },
  },
  {
    key: "coverImage",
    header: "Cover",
    render: (row) => {
      const src = row.coverImage;
      if (!src) return "—";
      return (
        <img
          src={String(src)}
          alt=""
          style={{
            width: 56,
            height: 42,
            objectFit: "cover",
            borderRadius: 6,
            border: "1px solid var(--border)",
            display: "block",
          }}
        />
      );
    },
  },
  {
    key: "startDate",
    header: "Starts",
    render: (row) => {
      const d = row.startDate;
      return d ? new Date(String(d)).toLocaleDateString() : "—";
    },
  },
  {
    key: "endDate",
    header: "Ends",
    render: (row) => {
      const d = row.endDate;
      return d ? new Date(String(d)).toLocaleDateString() : "—";
    },
  },
];

const fields: FieldConfig[] = [
  { name: "title", label: "Title (English)", type: "text", required: true },
  { name: "titleHi", label: "Title (Hindi)", type: "text" },
  {
    name: "slug",
    label: "Slug",
    type: "text",
    help: "URL identifier, e.g. public-awareness-campaign",
  },
  { name: "description", label: "Description", type: "textarea" },
  {
    name: "coverImage",
    label: "Cover Image",
    type: "image",
    uploadEndpoint: "/admin/movements/upload",
    publicIdField: "coverPublicId",
  } as FieldConfig,
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "DRAFT", label: "Draft" },
      { value: "PUBLISHED", label: "Published" },
      { value: "ARCHIVED", label: "Archived" },
    ],
  },
  { name: "startDate", label: "Start date", type: "date" },
  { name: "endDate", label: "End date", type: "date" },
];

export default function MovementsPage() {
  return (
    <AdminModulePage
      title="Movements"
      description="Manage organizational movements and activities."
      endpoint="/admin/movements"
      columns={columns}
      fields={fields}
    />
  );
}