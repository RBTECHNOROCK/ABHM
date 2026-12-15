"use client";

import { useState } from "react";
import AdminModulePage, {
  type FieldConfig,
} from "@/components/admin/AdminModulePage";
import type { Column } from "@/components/admin/DataTable";

interface Row {
  _id?: string;
  id?: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Column definitions — matches the Notice model
// ---------------------------------------------------------------------------
const columns: Column<Row>[] = [
  { key: "title", header: "Title" },
  {
    key: "titleHi",
    header: "Title (Hindi)",
    render: (row) => {
      const t = (row as Record<string, unknown>).titleHi;
      return t ? String(t) : "—";
    },
  },
  {
    key: "category",
    header: "Category",
    render: (row) => {
      const c = (row as Record<string, unknown>).category;
      if (!c) return "—";
      return (
        <span className="admin-badge admin-badge-neutral">
          {String(c)}
        </span>
      );
    },
  },
  {
    key: "isPublished",
    header: "Status",
    render: (row) => {
      const pub = Boolean((row as Record<string, unknown>).isPublished);
      return (
        <span
          className={`admin-badge ${
            pub ? "admin-badge-success" : "admin-badge-warning"
          }`}
        >
          {pub ? "Published" : "Draft"}
        </span>
      );
    },
  },
  {
    key: "attachmentUrl",
    header: "Attachment",
    render: (row) => {
      const url = (row as Record<string, unknown>).attachmentUrl;
      if (!url) return "—";
      return (
        <a
          href={String(url)}
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn admin-btn-outline"
          style={{ padding: "4px 8px", fontSize: 11 }}
        >
          Open
        </a>
      );
    },
  },
  {
    key: "publishAt",
    header: "Publish at",
    render: (row) => {
      const d = (row as Record<string, unknown>).publishAt;
      if (!d) return "Immediate";
      try {
        return new Date(String(d)).toLocaleString();
      } catch {
        return "—";
      }
    },
  },
  {
    key: "createdAt",
    header: "Created",
    render: (row) => {
      const d = (row as Record<string, unknown>).createdAt;
      if (!d) return "—";
      try {
        return new Date(String(d)).toLocaleDateString();
      } catch {
        return "—";
      }
    },
  },
];

// ---------------------------------------------------------------------------
// Form fields — matches the Notice model exactly
// ---------------------------------------------------------------------------
const fields: FieldConfig[] = [
  { name: "title", label: "Title (English)", type: "text", required: true },
  { name: "titleHi", label: "Title (Hindi)", type: "text" },
  { name: "body", label: "Body (English)", type: "textarea" },
  { name: "bodyHi", label: "Body (Hindi)", type: "textarea" },
  {
    name: "category",
    label: "Category",
    type: "text",
    help: "e.g. Notice, Circular, Event, Membership",
  },
  {
    name: "attachmentUrl",
    label: "Attachment URL",
    type: "text",
    help: "Paste a Cloudinary URL or any hosted file link (PDF, image).",
  },
  {
    name: "attachmentPublicId",
    label: "Attachment Public ID",
    type: "text",
    help: "Cloudinary public_id — used to clean up the asset on delete.",
  },
  {
    name: "isPublished",
    label: "Published",
    type: "checkbox",
    help: "Only published notices appear on the public site.",
  },
  {
    name: "publishAt",
    label: "Publish at (leave empty for immediate)",
    type: "date",
    help: "Schedule the notice to become visible at a future date.",
  },
];

// ---------------------------------------------------------------------------
// Helper: coerce unknown to a safe ReactNode string
// ---------------------------------------------------------------------------
function toText(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  try {
    return String(value);
  } catch {
    return "—";
  }
}

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------
export default function NoticesPage() {
  const [viewing, setViewing] = useState<Row | null>(null);

  const tableColumns: Column<Row>[] = [
    ...columns,
    {
      key: "__view",
      header: "View",
      render: (row: Row) => (
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={() => setViewing(row)}
        >
          View more
        </button>
      ),
    },
  ];

  return (
    <>
      <AdminModulePage
        title="Notices"
        description="Manage notices and circulars. Only published notices appear on the public site."
        endpoint="/admin/notices"
        columns={tableColumns}
        fields={fields}
      />

      {viewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
        >
          <div
            className="admin-modal"
            style={{ maxWidth: 720 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                {toText(viewing.title)}
              </h2>
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-modal-body">
              <dl
                style={{
                  display: "grid",
                  gridTemplateColumns: "140px 1fr",
                  gap: "12px 16px",
                  margin: 0,
                  fontSize: 13,
                }}
              >
                <MetaRow label="Title (EN)" value={toText(viewing.title)} />
                <MetaRow label="Title (HI)" value={toText(viewing.titleHi)} />
                <MetaRow label="Category" value={toText(viewing.category)} />
                <MetaRow
                  label="Status"
                  value={
                    <span
                      className={`admin-badge ${
                        viewing.isPublished
                          ? "admin-badge-success"
                          : "admin-badge-warning"
                      }`}
                    >
                      {viewing.isPublished ? "Published" : "Draft"}
                    </span>
                  }
                />
                <MetaRow
                  label="Publish at"
                  value={
                    viewing.publishAt
                      ? new Date(String(viewing.publishAt)).toLocaleString()
                      : "Immediate"
                  }
                />
                <MetaRow
                  label="Created"
                  value={
                    viewing.createdAt
                      ? new Date(String(viewing.createdAt)).toLocaleString()
                      : "—"
                  }
                />
                <MetaRow
                  label="Updated"
                  value={
                    viewing.updatedAt
                      ? new Date(String(viewing.updatedAt)).toLocaleString()
                      : "—"
                  }
                />
                <MetaRow
                  label="Attachment"
                  value={
                    viewing.attachmentUrl ? (
                      <a
                        href={String(viewing.attachmentUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-btn admin-btn-outline"
                        style={{ padding: "4px 8px", fontSize: 11 }}
                      >
                        Open attachment
                      </a>
                    ) : (
                      "—"
                    )
                  }
                />
              </dl>

              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--border)",
                  margin: "20px 0",
                }}
              />

              <div style={{ marginBottom: 16 }}>
                <h4
                  style={{
                    margin: "0 0 6px",
                    color: "var(--navy)",
                    fontSize: 13,
                  }}
                >
                  Body (English)
                </h4>
                <p
                  style={{
                    margin: 0,
                    whiteSpace: "pre-line",
                    color: "var(--text)",
                    fontSize: 13,
                    lineHeight: 1.7,
                  }}
                >
                  {toText(viewing.body)}
                </p>
              </div>

              {Boolean(viewing.bodyHi) && (
                <div>
                  <h4
                    style={{
                      margin: "0 0 6px",
                      color: "var(--navy)",
                      fontSize: 13,
                    }}
                  >
                    Body (Hindi)
                  </h4>
                  <p
                    style={{
                      margin: 0,
                      whiteSpace: "pre-line",
                      color: "var(--text)",
                      fontSize: 13,
                      lineHeight: 1.7,
                    }}
                  >
                    {toText(viewing.bodyHi)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// MetaRow — value is ReactNode; callers pass strings, JSX, or "—"
// ---------------------------------------------------------------------------
function MetaRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <>
      <dt style={{ color: "var(--muted)", fontWeight: 600 }}>{label}</dt>
      <dd style={{ margin: 0, color: "var(--text)" }}>
        {value == null || value === "" ? "—" : value}
      </dd>
    </>
  );
}