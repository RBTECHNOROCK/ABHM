"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Eye, Trash2, Upload, X } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api, ApiError } from "@/lib/api";

// ---------------------------------------------------------------------------
// Hierarchy role catalog (keep in sync with backend/src/constants/orgRoles.js)
// ---------------------------------------------------------------------------
const ORG_ROLES: { value: string; label: string; level: string }[] = [
  // National
  { value: "national-president",         label: "राष्ट्रीय अध्यक्ष",            level: "National" },
  { value: "national-working-president", label: "कार्यकारी अध्यक्ष",            level: "National" },
  { value: "national-vice-president",    label: "राष्ट्रीय उपाध्यक्ष",          level: "National" },
  { value: "national-general-secretary", label: "राष्ट्रीय महामंत्री",          level: "National" },
  { value: "national-treasurer",         label: "राष्ट्रीय कोषाध्यक्ष",         level: "National" },
  { value: "national-executive",         label: "राष्ट्रीय कार्यकारिणी सदस्य",  level: "National" },
  // State
  { value: "state-president",            label: "प्रदेश अध्यक्ष",               level: "State" },
  { value: "state-vice-president",       label: "प्रदेश उपाध्यक्ष",             level: "State" },
  { value: "state-general-secretary",    label: "प्रदेश महामंत्री",             level: "State" },
  { value: "state-treasurer",            label: "प्रदेश कोषाध्यक्ष",            level: "State" },
  // District
  { value: "district-president",         label: "जिला अध्यक्ष",                 level: "District" },
  { value: "district-vice-president",    label: "जिला उपाध्यक्ष",               level: "District" },
  { value: "district-general-secretary", label: "जिला महामंत्री",                level: "District" },
  // Block
  { value: "block-president",            label: "ब्लॉक अध्यक्ष",                level: "Block" },
  { value: "block-vice-president",       label: "ब्लॉक उपाध्यक्ष",              level: "Block" },
];

const LEVEL_OPTIONS = ["National", "State", "District", "Block"] as const;

interface OrgMemberRow extends Record<string, unknown> {
  _id?: string;
  id?: string;
  name?: string;
  nameHi?: string;
  // hierarchy fields (new)
  roleSlug?: string;
  roleLabel?: string;
  roleLabelHi?: string;
  roleOrder?: number;
  // legacy free-text role (existing docs)
  role?: string;
  roleHi?: string;
  level?: string;
  levelHi?: string;
  location?: string;
  locationHi?: string;
  photoUrl?: string;
  photoPublicId?: string;
  order?: number;
  isActive?: boolean;
  createdAt?: string;
}

interface UploadedImage {
  url: string;
  publicId: string;
}

function extractRows(response: any): OrgMemberRow[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

const columns: Column<OrgMemberRow>[] = [
  {
    key: "photoUrl",
    header: "Photo",
    render: (row) => {
      if (!row.photoUrl) return "—";
      return (
        <img
          src={String(row.photoUrl)}
          alt=""
          style={{
            width: 44,
            height: 44,
            objectFit: "cover",
            borderRadius: "50%",
            border: "1px solid var(--border)",
            display: "block",
          }}
        />
      );
    },
  },
  {
    key: "name",
    header: "Name",
    render: (row) => (
      <div>
        <div style={{ fontWeight: 600 }}>{String(row.name ?? "")}</div>
        {row.nameHi ? (
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            {String(row.nameHi)}
          </div>
        ) : null}
      </div>
    ),
  },
  {
    key: "role",
    header: "Role",
    render: (row) => {
      // Prefer hierarchy role label; fall back to legacy free-text role
      const label = row.roleLabel ?? row.role ?? "";
      const hi = row.roleLabelHi ?? row.roleHi ?? "";
      return (
        <div>
          <div>{String(label)}</div>
          {hi ? (
            <div style={{ fontSize: 11, color: "var(--muted)" }}>
              {String(hi)}
            </div>
          ) : null}
        </div>
      );
    },
  },
  {
    key: "level",
    header: "Level",
    render: (row) => {
      const l = String(row.level ?? "");
      const cls =
        l === "National"
          ? "admin-badge-warning"
          : l === "State"
          ? "admin-badge-info"
          : "admin-badge-neutral";
      return <span className={`admin-badge ${cls}`}>{l || "—"}</span>;
    },
  },
  {
    key: "location",
    header: "Location",
    render: (row) => String(row.location ?? "—"),
  },
  {
    key: "order",
    header: "Order",
    render: (row) => String(row.order ?? 0),
  },
  {
    key: "isActive",
    header: "Active",
    render: (row) => (
      <span
        className={`admin-badge ${
          row.isActive ? "admin-badge-success" : "admin-badge-neutral"
        }`}
      >
        {row.isActive ? "Active" : "Hidden"}
      </span>
    ),
  },
];

export default function OrganizationPage() {
  const [rows, setRows] = useState<OrgMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<OrgMemberRow | null>(null);
  const [viewing, setViewing] = useState<OrgMemberRow | null>(null);
  const [deleting, setDeleting] = useState<OrgMemberRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await api.get<unknown>("/admin/organizational-members");
      setRows(extractRows(result));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to load members."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete() {
    if (!deleting) return;
    const id = String(deleting._id ?? deleting.id ?? "");
    if (!id) {
      setDeleting(null);
      return;
    }
    setDeleteBusy(true);
    try {
      await api.delete(`/admin/organizational-members/${id}`);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const tableColumns: Column<OrgMemberRow>[] = [
    ...columns,
    {
      key: "__actions",
      header: "Actions",
      render: (row) => (
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => setViewing(row)}
            title="View"
            style={{ padding: "4px 8px" }}
          >
            <Eye size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => setEditing(row)}
            title="Edit"
            style={{ padding: "4px 8px" }}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-danger"
            onClick={() => setDeleting(row)}
            title="Delete"
            style={{ padding: "4px 8px" }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title="Organization"
        description="Manage the organization's leadership hierarchy — National, State, District, Block levels. Roles are assigned from the hierarchy catalog."
      />

      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-toolbar" style={{ justifyContent: "flex-end" }}>
        <button
          type="button"
          className="admin-btn admin-btn-accent"
          onClick={() => setCreating(true)}
        >
          New member
        </button>
      </div>

      <DataTable columns={tableColumns} rows={rows} loading={loading} />

      {creating && (
        <OrgMemberFormModal
          mode="create"
          onClose={() => setCreating(false)}
          onSaved={async () => {
            setCreating(false);
            await load();
          }}
        />
      )}

      {editing && (
        <OrgMemberFormModal
          mode="edit"
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
          }}
        />
      )}

      {viewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
        >
          <div
            className="admin-modal"
            style={{ maxWidth: 560 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                {String(viewing.name ?? "Member")}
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
              {viewing.photoUrl && (
                <img
                  src={String(viewing.photoUrl)}
                  alt=""
                  style={{
                    width: "100%",
                    maxHeight: 300,
                    objectFit: "contain",
                    borderRadius: 8,
                    marginBottom: 16,
                    background: "#f1f5f9",
                  }}
                />
              )}
              <dl
                style={{
                  display: "grid",
                  gridTemplateColumns: "140px 1fr",
                  gap: "10px 16px",
                  margin: 0,
                  fontSize: 13,
                }}
              >
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Name (EN)
                </dt>
                <dd style={{ margin: 0 }}>{String(viewing.name ?? "—")}</dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Name (HI)
                </dt>
                <dd style={{ margin: 0 }}>{String(viewing.nameHi ?? "—")}</dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Level
                </dt>
                <dd style={{ margin: 0 }}>{String(viewing.level ?? "—")}</dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Role (EN)
                </dt>
                <dd style={{ margin: 0 }}>
                  {String(viewing.roleLabel ?? viewing.role ?? "—")}
                </dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Role (HI)
                </dt>
                <dd style={{ margin: 0 }}>
                  {String(viewing.roleLabelHi ?? viewing.roleHi ?? "—")}
                </dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Location
                </dt>
                <dd style={{ margin: 0 }}>{String(viewing.location ?? "—")}</dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Order
                </dt>
                <dd style={{ margin: 0 }}>{String(viewing.order ?? 0)}</dd>
                <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
                  Status
                </dt>
                <dd style={{ margin: 0 }}>
                  <span
                    className={`admin-badge ${
                      viewing.isActive
                        ? "admin-badge-success"
                        : "admin-badge-neutral"
                    }`}
                  >
                    {viewing.isActive ? "Active" : "Hidden"}
                  </span>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal" style={{ maxWidth: 480 }}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete this member?</h2>
            </div>
            <div className="admin-modal-body">
              <p className="admin-page-description">
                This removes them from the organization structure. Their photo
                will also be deleted from Cloudinary.
              </p>
              <p style={{ marginTop: 12, fontWeight: 600 }}>
                {String(deleting.name ?? "Untitled")}
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setDeleting(null)}
                disabled={deleteBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
                disabled={deleteBusy}
              >
                {deleteBusy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form modal — hierarchy role assignment
// ---------------------------------------------------------------------------
function OrgMemberFormModal({
  mode,
  initial,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  initial?: OrgMemberRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(String(initial?.name ?? ""));
  const [nameHi, setNameHi] = useState(String(initial?.nameHi ?? ""));
  const [level, setLevel] = useState<string>(
    String(initial?.level ?? "National")
  );
  const [levelHi, setLevelHi] = useState(String(initial?.levelHi ?? ""));
  const [roleSlug, setRoleSlug] = useState(String(initial?.roleSlug ?? ""));
  const [location, setLocation] = useState(String(initial?.location ?? ""));
  const [locationHi, setLocationHi] = useState(
    String(initial?.locationHi ?? "")
  );
  const [order, setOrder] = useState(String(initial?.order ?? "0"));
  const [isActive, setIsActive] = useState(
    initial?.isActive === undefined ? true : Boolean(initial.isActive)
  );

  const [photoUrl, setPhotoUrl] = useState(String(initial?.photoUrl ?? ""));
  const [photoPublicId, setPhotoPublicId] = useState(
    String(initial?.photoPublicId ?? "")
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Roles filtered by selected level
  const availableRoles = useMemo(
    () => ORG_ROLES.filter((r) => r.level === level),
    [level]
  );

  // Reset role if it no longer belongs to the selected level
  useEffect(() => {
    if (!roleSlug) return;
    if (!availableRoles.some((r) => r.value === roleSlug)) {
      setRoleSlug("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  async function handleUpload(file: File) {
    const ONE_MB = 1024 * 1024;
    if (file.size >= ONE_MB) {
      setUploadError("Photo must be under 1 MB.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.upload<{ success: boolean; data: UploadedImage }>(
        "/admin/organizational-members/upload",
        fd
      );
      if (!res?.data?.url) throw new Error("No URL in upload response.");
      setPhotoUrl(res.data.url);
      setPhotoPublicId(res.data.publicId);
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!roleSlug) {
      setError("Please select a role from the hierarchy.");
      return;
    }
    setSaving(true);
    setError(null);

    const payload = {
      name,
      nameHi,
      level,
      levelHi,
      roleSlug,
      location,
      locationHi,
      photoUrl,
      photoPublicId,
      order: Number(order) || 0,
      isActive,
    };

    try {
      if (mode === "create") {
        await api.post("/admin/organizational-members", payload);
      } else {
        const id = String(initial?._id ?? initial?.id ?? "");
        if (!id) throw new Error("Missing record ID");
        await api.patch(`/admin/organizational-members/${id}`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed.");
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal" style={{ maxWidth: 720 }}>
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {mode === "create" ? "New organizational member" : "Edit member"}
          </h2>
        </div>
        <form
          className="admin-modal-body admin-form"
          onSubmit={handleSubmit}
          style={{ maxHeight: "80vh", overflowY: "auto" }}
        >
          {/* PHOTO */}
          <div className="admin-form-group">
            <label className="admin-form-label">Photo</label>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {photoUrl ? (
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <img
                    src={photoUrl}
                    alt=""
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: "50%",
                      border: "1px solid var(--border)",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl("");
                      setPhotoPublicId("");
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      border: 0,
                      background: "rgba(15,23,42,0.75)",
                      color: "white",
                      cursor: "pointer",
                    }}
                    aria-label="Remove photo"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: "50%",
                    border: "2px dashed var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--muted)",
                    fontSize: 11,
                    flexShrink: 0,
                  }}
                >
                  No photo
                </div>
              )}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={uploading || saving}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || saving}
                >
                  <Upload size={14} style={{ marginRight: 6 }} />
                  {uploading
                    ? "Uploading…"
                    : photoUrl
                    ? "Replace photo"
                    : "Upload photo"}
                </button>
                <p className="admin-form-help" style={{ marginTop: 6 }}>
                  PNG, JPG — under 1 MB
                </p>
                {uploadError && (
                  <p
                    className="admin-form-error"
                    style={{ marginTop: 6 }}
                    role="alert"
                  >
                    {uploadError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* NAME */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="name">
              Name (English) *
            </label>
            <input
              id="name"
              className="admin-form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="nameHi">
              Name (Hindi)
            </label>
            <input
              id="nameHi"
              className="admin-form-input"
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
            />
          </div>

          {/* LEVEL */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="level">
              Level *
            </label>
            <select
              id="level"
              className="admin-form-select"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              {LEVEL_OPTIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="levelHi">
              Level (Hindi)
            </label>
            <input
              id="levelHi"
              className="admin-form-input"
              value={levelHi}
              onChange={(e) => setLevelHi(e.target.value)}
              placeholder="राष्ट्रीय, राज्य, जिला, ब्लॉक"
            />
          </div>

          {/* ROLE — hierarchy dropdown */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="roleSlug">
              Role * (from {level} hierarchy)
            </label>
            <select
              id="roleSlug"
              className="admin-form-select"
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value)}
              required
            >
              <option value="">— Select a role —</option>
              {availableRoles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <p className="admin-form-help">
              Only roles belonging to the selected level are shown.
            </p>
          </div>

          {/* LOCATION */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="location">
              Location (English)
            </label>
            <input
              id="location"
              className="admin-form-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Haryana, Uttar Pradesh, etc."
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="locationHi">
              Location (Hindi)
            </label>
            <input
              id="locationHi"
              className="admin-form-input"
              value={locationHi}
              onChange={(e) => setLocationHi(e.target.value)}
              placeholder="हरियाणा, उत्तर प्रदेश"
            />
          </div>

          {/* ORDER */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="order">
              Display order
            </label>
            <input
              id="order"
              className="admin-form-input"
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            />
            <p className="admin-form-help">
              Lower numbers appear first within the same level.
            </p>
          </div>

          {/* ACTIVE */}
          <div className="admin-form-group">
            <label
              className="admin-form-label"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active (visible on public site)
            </label>
          </div>

          {error && (
            <p className="admin-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="admin-modal-footer" style={{ padding: 0 }}>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={onClose}
              disabled={saving || uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving || uploading}
            >
              {saving ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}