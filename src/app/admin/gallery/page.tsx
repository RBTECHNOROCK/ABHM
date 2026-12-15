"use client";

import { useEffect, useState } from "react";
import { Pencil, Eye, Trash2 } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";

import { api, ApiError } from "@/lib/api";
import FileDropzone from "./FileDropzone";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface GalleryRow extends Record<string, unknown> {
  _id?: string;
  id?: string;
  title?: string;
  titleHi?: string;
  category?: string;
  categoryHi?: string;
  description?: string;
  descriptionHi?: string;
  imageUrl?: string;
  imagePublicId?: string;
  aspectRatio?: "square" | "portrait" | "landscape";
  isPublished?: boolean;
  createdAt?: string;
}

function extractRows(response: any): GalleryRow[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

// ---------------------------------------------------------------------------
// Table columns
// ---------------------------------------------------------------------------
const columns: Column<GalleryRow>[] = [
  {
    key: "imageUrl",
    header: "Image",
    render: (row) => {
      if (!row.imageUrl) return "—";
      return (
        <img
          src={String(row.imageUrl)}
          alt=""
          style={{
            width: 72,
            height: 52,
            objectFit: "cover",
            borderRadius: 6,
            border: "1px solid var(--border)",
            display: "block",
          }}
        />
      );
    },
  },
  { key: "title", header: "Title" },
  {
    key: "titleHi",
    header: "Title (Hindi)",
    render: (row) => (row.titleHi ? String(row.titleHi) : "—"),
  },
  {
    key: "category",
    header: "Category",
    render: (row) =>
      row.category ? (
        <span className="admin-badge admin-badge-neutral">
          {String(row.category)}
        </span>
      ) : (
        "—"
      ),
  },
  {
    key: "aspectRatio",
    header: "Aspect",
    render: (row) => (row.aspectRatio ? String(row.aspectRatio) : "square"),
  },
  {
    key: "isPublished",
    header: "Status",
    render: (row) => (
      <span
        className={`admin-badge ${
          row.isPublished ? "admin-badge-success" : "admin-badge-neutral"
        }`}
      >
        {row.isPublished ? "Published" : "Hidden"}
      </span>
    ),
  },
  { key: "createdAt", header: "Created" },
];

// ---------------------------------------------------------------------------
// Main page component
// ---------------------------------------------------------------------------
export default function GalleryPage() {
  const [rows, setRows] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<GalleryRow | null>(null);
  const [viewing, setViewing] = useState<GalleryRow | null>(null);
  const [deleting, setDeleting] = useState<GalleryRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await api.get<unknown>("/admin/gallery");
      setRows(extractRows(result));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to load gallery.",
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
      await api.delete(`/admin/gallery/${id}`);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    } finally {
      setDeleteBusy(false);
    }
  }

  // Actions column, built inside the component to capture state setters
  const tableColumns: Column<GalleryRow>[] = [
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
            title="View details"
            aria-label="View"
            style={{ padding: "4px 8px" }}
          >
            <Eye size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => setEditing(row)}
            title="Edit metadata"
            aria-label="Edit"
            style={{ padding: "4px 8px" }}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-danger"
            onClick={() => setDeleting(row)}
            title="Delete"
            aria-label="Delete"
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
        title="Gallery"
        description="Manage gallery images. Each image is a single record with title, category, and aspect ratio."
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
          New image
        </button>
      </div>

      <DataTable columns={tableColumns} rows={rows} loading={loading} />

      {/* CREATE */}
      {creating && (
        <CreateImageModal
          onClose={() => setCreating(false)}
          onCreated={async () => {
            setCreating(false);
            await load();
          }}
        />
      )}

      {/* EDIT */}
      {editing && (
        <EditImageModal
          row={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
          }}
        />
      )}

      {/* VIEW */}
      {viewing && (
        <ViewImageModal row={viewing} onClose={() => setViewing(null)} />
      )}

      {/* DELETE */}
      {deleting && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal" style={{ maxWidth: 480 }}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete this image?</h2>
            </div>
            <div className="admin-modal-body">
              <p className="admin-page-description">
                The image will be removed from Cloudinary and the database. This
                action cannot be undone.
              </p>
              {deleting.imageUrl && (
                <img
                  src={String(deleting.imageUrl)}
                  alt=""
                  style={{
                    width: "100%",
                    maxHeight: 200,
                    objectFit: "contain",
                    borderRadius: 8,
                    marginTop: 12,
                    background: "#f1f5f9",
                  }}
                />
              )}
              <p style={{ marginTop: 12, fontWeight: 600 }}>
                {String(deleting.title ?? "Untitled")}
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
// CREATE modal — single-image record, multi-file upload (one record per file)
// ---------------------------------------------------------------------------
function CreateImageModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [category, setCategory] = useState("");
  const [categoryHi, setCategoryHi] = useState("");
  const [description, setDescription] = useState("");
  const [aspectRatio, setAspectRatio] = useState<
    "square" | "portrait" | "landscape"
  >("square");
  const [isPublished, setIsPublished] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0) {
      setError("Select at least one image.");
      return;
    }
    if (files.length > 12) {
      setError("Maximum 12 images at once.");
      return;
    }
    const ONE_MB = 1024 * 1024;
    const oversize = files.filter((f) => f.size >= ONE_MB);
    if (oversize.length > 0) {
      setError(
        `${oversize.length} file${oversize.length > 1 ? "s" : ""} must be under 1 MB. Remove them and try again.`,
      );
      return;
    }
    setSaving(true);
    setError(null);

    const fd = new FormData();
    fd.append("title", title || "Gallery image");
    fd.append("titleHi", titleHi);
    fd.append("category", category || "General");
    fd.append("categoryHi", categoryHi);
    fd.append("description", description);
    fd.append("aspectRatio", aspectRatio);
    fd.append("isPublished", isPublished ? "true" : "false");
    for (const file of files) {
      fd.append("images", file);
    }

    api
      .upload("/admin/gallery/upload", fd)
      .then(() => onCreated())
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Upload failed.");
        setSaving(false);
      });
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">New gallery image</h2>
        </div>
        <form className="admin-modal-body admin-form" onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="title">
              Title (English)
            </label>
            <input
              id="title"
              className="admin-form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="National Executive Meeting"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="titleHi">
              Title (Hindi)
            </label>
            <input
              id="titleHi"
              className="admin-form-input"
              value={titleHi}
              onChange={(e) => setTitleHi(e.target.value)}
              placeholder="राष्ट्रीय कार्यकारिणी बैठक"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="category">
              Category (English)
            </label>
            <input
              id="category"
              className="admin-form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Events"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="categoryHi">
              Category (Hindi)
            </label>
            <input
              id="categoryHi"
              className="admin-form-input"
              value={categoryHi}
              onChange={(e) => setCategoryHi(e.target.value)}
              placeholder="कार्यक्रम"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className="admin-form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="aspectRatio">
              Aspect ratio
            </label>
            <select
              id="aspectRatio"
              className="admin-form-select"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as any)}
            >
              <option value="square">Square (1:1)</option>
              <option value="portrait">Portrait (3:4)</option>
              <option value="landscape">Landscape (4:3)</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">
              Images (max 12, each under 1 MB)
            </label>
            <FileDropzone
              files={files}
              onChange={setFiles}
              maxFiles={12}
              maxSizeMB={1}
              accept="image/*"
              disabled={saving}
            />
          </div>
          <div className="admin-form-group">
            <label
              className="admin-form-label"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publish immediately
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
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving}
            >
              {saving ? "Uploading…" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// EDIT modal — update metadata only (title, category, description, aspect, published)
// The image itself cannot be changed here; delete + re-upload for that.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// EDIT modal — metadata + optional image replacement (two-phase)
// Phase 1: replace image (PATCH /admin/gallery/:id/image) — happens on file pick
// Phase 2: save metadata (PATCH /admin/gallery/:id) — happens on submit
// ---------------------------------------------------------------------------
function EditImageModal({
  row,
  onClose,
  onSaved,
}: {
  row: GalleryRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(String(row.title ?? ""));
  const [titleHi, setTitleHi] = useState(String(row.titleHi ?? ""));
  const [category, setCategory] = useState(String(row.category ?? ""));
  const [categoryHi, setCategoryHi] = useState(String(row.categoryHi ?? ""));
  const [description, setDescription] = useState(String(row.description ?? ""));
  const [aspectRatio, setAspectRatio] = useState<string>(
    String(row.aspectRatio ?? "square"),
  );
  const [isPublished, setIsPublished] = useState(Boolean(row.isPublished));

  // Image state — starts from the existing record, updated on replace
  const [imageUrl, setImageUrl] = useState<string>(String(row.imageUrl ?? ""));
  const [replacingImage, setReplacingImage] = useState(false);
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [pendingReplacement, setPendingReplacement] = useState<File | null>(
    null,
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // When a new file is picked, stage it (uploaded on submit, not immediately)
  function handleImagePicked(newFiles: File[]) {
    setReplaceError(null);
    const file = newFiles[0];
    if (!file) {
      setPendingReplacement(null);
      return;
    }
    const ONE_MB = 1024 * 1024;
    if (file.size >= ONE_MB) {
      setReplaceError("New image must be under 1 MB.");
      setPendingReplacement(null);
      return;
    }
    setPendingReplacement(file);
    // Show a local preview of the new file
    setImageUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setReplaceError(null);

    try {
      const id = String(row._id ?? row.id ?? "");
      if (!id) throw new Error("Missing record ID");

      // Phase 1 — replace image if one was picked
      if (pendingReplacement) {
        setReplacingImage(true);
        const fd = new FormData();
        fd.append("image", pendingReplacement);
        await api.upload(`/admin/gallery/${id}/image`, fd);
        setReplacingImage(false);
      }

      // Phase 2 — update metadata
      await api.patch(`/admin/gallery/${id}`, {
        title,
        titleHi,
        category,
        categoryHi,
        description,
        aspectRatio,
        isPublished,
      });

      onSaved();
    } catch (err) {
      setReplacingImage(false);
      setError(err instanceof ApiError ? err.message : "Save failed.");
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal" style={{ maxWidth: 720 }}>
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">Edit gallery image</h2>
        </div>
        <form className="admin-modal-body admin-form" onSubmit={handleSubmit}>
          {/* IMAGE REPLACEMENT */}
          <div className="admin-form-group">
            <label className="admin-form-label">Image</label>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt=""
                  style={{
                    width: 140,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    background: "#f1f5f9",
                    flexShrink: 0,
                  }}
                />
              )}
              <div style={{ flex: 1 }}>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  id="replace-image-input"
                  disabled={saving || replacingImage}
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    handleImagePicked(files);
                    e.target.value = "";
                  }}
                />
                <label
                  htmlFor="replace-image-input"
                  className="admin-btn admin-btn-outline"
                  style={{
                    display: "inline-flex",
                    cursor:
                      saving || replacingImage ? "not-allowed" : "pointer",
                    opacity: saving || replacingImage ? 0.6 : 1,
                  }}
                >
                  {pendingReplacement
                    ? "Change selected image"
                    : "Replace image"}
                </label>
                {pendingReplacement && (
                  <p
                    className="admin-form-help"
                    style={{ marginTop: 6, color: "var(--orange)" }}
                  >
                    New image selected — will replace on save.
                  </p>
                )}
                {!pendingReplacement && (
                  <p className="admin-form-help" style={{ marginTop: 6 }}>
                    Leave as-is to keep the current image. New image must be
                    under 1 MB.
                  </p>
                )}
                {replaceError && (
                  <p
                    className="admin-form-error"
                    style={{ marginTop: 6 }}
                    role="alert"
                  >
                    {replaceError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* METADATA */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-title">
              Title (English)
            </label>
            <input
              id="edit-title"
              className="admin-form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-titleHi">
              Title (Hindi)
            </label>
            <input
              id="edit-titleHi"
              className="admin-form-input"
              value={titleHi}
              onChange={(e) => setTitleHi(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-category">
              Category (English)
            </label>
            <input
              id="edit-category"
              className="admin-form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-categoryHi">
              Category (Hindi)
            </label>
            <input
              id="edit-categoryHi"
              className="admin-form-input"
              value={categoryHi}
              onChange={(e) => setCategoryHi(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-description">
              Description
            </label>
            <textarea
              id="edit-description"
              className="admin-form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="edit-aspectRatio">
              Aspect ratio
            </label>
            <select
              id="edit-aspectRatio"
              className="admin-form-select"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
            >
              <option value="square">Square (1:1)</option>
              <option value="portrait">Portrait (3:4)</option>
              <option value="landscape">Landscape (4:3)</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label
              className="admin-form-label"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Published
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
              disabled={saving || replacingImage}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving || replacingImage}
            >
              {replacingImage
                ? "Replacing image…"
                : saving
                  ? "Saving…"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// VIEW modal — read-only details
// ---------------------------------------------------------------------------
function ViewImageModal({
  row,
  onClose,
}: {
  row: GalleryRow;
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
        style={{ maxWidth: 640 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {String(row.title ?? "Gallery image")}
          </h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="admin-modal-body">
          {row.imageUrl && (
            <img
              src={String(row.imageUrl)}
              alt=""
              style={{
                width: "100%",
                maxHeight: 360,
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
              Title (EN)
            </dt>
            <dd style={{ margin: 0 }}>{String(row.title ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
              Title (HI)
            </dt>
            <dd style={{ margin: 0 }}>{String(row.titleHi ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Category</dt>
            <dd style={{ margin: 0 }}>{String(row.category ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
              Category (HI)
            </dt>
            <dd style={{ margin: 0 }}>{String(row.categoryHi ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>
              Aspect ratio
            </dt>
            <dd style={{ margin: 0 }}>{String(row.aspectRatio ?? "square")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Status</dt>
            <dd style={{ margin: 0 }}>
              <span
                className={`admin-badge ${
                  row.isPublished
                    ? "admin-badge-success"
                    : "admin-badge-neutral"
                }`}
              >
                {row.isPublished ? "Published" : "Hidden"}
              </span>
            </dd>
          </dl>
          {row.description && (
            <>
              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--border)",
                  margin: "16px 0",
                }}
              />
              <p
                style={{
                  margin: 0,
                  whiteSpace: "pre-line",
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                {String(row.description)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
