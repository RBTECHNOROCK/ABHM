"use client";

import { useEffect, useRef, useState } from "react";
import { Pencil, Eye, Trash2, Upload, X, Star } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api, ApiError } from "@/lib/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface BlogRow extends Record<string, unknown> {
  _id?: string;
  id?: string;
  title?: string;
  titleHi?: string;
  slug?: string;
  content?: string;
  contentHi?: string;
  excerpt?: string;
  excerptHi?: string;
  category?: string;
  categoryHi?: string;
  author?: string;
  authorHi?: string;
  tags?: string[];
  featuredImage?: string;
  featuredImagePublicId?: string;
  isFeatured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  status?: "DRAFT" | "PUBLISHED";
  publishedAt?: string;
  createdAt?: string;
}

interface UploadedImage {
  url: string;
  publicId: string;
}

function extractRows(response: any): BlogRow[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

// ---------------------------------------------------------------------------
// Columns
// ---------------------------------------------------------------------------
const columns: Column<BlogRow>[] = [
  {
    key: "featuredImage",
    header: "Cover",
    render: (row) => {
      if (!row.featuredImage) return "—";
      return (
        <img
          src={String(row.featuredImage)}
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
    key: "author",
    header: "Author",
    render: (row) => (row.author ? String(row.author) : "—"),
  },
  {
    key: "isFeatured",
    header: "Featured",
    render: (row) =>
      row.isFeatured ? (
        <Star size={16} fill="var(--orange)" stroke="var(--orange)" />
      ) : (
        "—"
      ),
  },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const s = String(row.status ?? "DRAFT");
      return (
        <span
          className={`admin-badge ${
            s === "PUBLISHED" ? "admin-badge-success" : "admin-badge-warning"
          }`}
        >
          {s === "PUBLISHED" ? "Published" : "Draft"}
        </span>
      );
    },
  },
  {
    key: "publishedAt",
    header: "Published",
    render: (row) => {
      const d = row.publishedAt;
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
// Page
// ---------------------------------------------------------------------------
export default function BlogsPage() {
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<BlogRow | null>(null);
  const [viewing, setViewing] = useState<BlogRow | null>(null);
  const [deleting, setDeleting] = useState<BlogRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await api.get<unknown>("/admin/blogs");
      setRows(extractRows(result));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load blogs.");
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
      await api.delete(`/admin/blogs/${id}`);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const tableColumns: Column<BlogRow>[] = [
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
        title="Blog Posts"
        description="Manage blog posts. Only published posts appear on the public site."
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
          New post
        </button>
      </div>

      <DataTable columns={tableColumns} rows={rows} loading={loading} />

      {creating && (
        <BlogFormModal
          mode="create"
          onClose={() => setCreating(false)}
          onSaved={async () => {
            setCreating(false);
            await load();
          }}
        />
      )}

      {editing && (
        <BlogFormModal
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
        <BlogViewModal row={viewing} onClose={() => setViewing(null)} />
      )}

      {deleting && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal" style={{ maxWidth: 480 }}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete this blog post?</h2>
            </div>
            <div className="admin-modal-body">
              <p className="admin-page-description">
                The post and its featured image will be permanently removed.
                This cannot be undone.
              </p>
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
// Create / Edit form — now includes ALL fields
// ---------------------------------------------------------------------------
function BlogFormModal({
  mode,
  initial,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  initial?: BlogRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  // Titles
  const [title, setTitle] = useState(String(initial?.title ?? ""));
  const [titleHi, setTitleHi] = useState(String(initial?.titleHi ?? ""));
  const [slug, setSlug] = useState(String(initial?.slug ?? ""));

  // Excerpts — bilingual
  const [excerpt, setExcerpt] = useState(String(initial?.excerpt ?? ""));
  const [excerptHi, setExcerptHi] = useState(String(initial?.excerptHi ?? ""));

  // Categories — bilingual
  const [category, setCategory] = useState(String(initial?.category ?? ""));
  const [categoryHi, setCategoryHi] = useState(String(initial?.categoryHi ?? ""));

  // Authors — bilingual (defaults to Admin/प्रशासक)
  const [author, setAuthor] = useState(String(initial?.author ?? "Admin"));
  const [authorHi, setAuthorHi] = useState(String(initial?.authorHi ?? "प्रशासक"));

  // Content — bilingual
  const [content, setContent] = useState(String(initial?.content ?? ""));
  const [contentHi, setContentHi] = useState(String(initial?.contentHi ?? ""));

  // Tags
  const [tags, setTags] = useState(
    Array.isArray(initial?.tags) ? (initial!.tags as string[]).join(", ") : ""
  );

  // SEO
  const [seoTitle, setSeoTitle] = useState(String(initial?.seoTitle ?? ""));
  const [seoDescription, setSeoDescription] = useState(
    String(initial?.seoDescription ?? "")
  );

  // Publish
  const [status, setStatus] = useState<string>(
    String(initial?.status ?? "DRAFT")
  );
  const [publishedAt, setPublishedAt] = useState(
    initial?.publishedAt
      ? new Date(String(initial.publishedAt)).toISOString().slice(0, 10)
      : ""
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(initial?.isFeatured));

  // Featured image
  const [featuredImage, setFeaturedImage] = useState<string>(
    String(initial?.featuredImage ?? "")
  );
  const [featuredImagePublicId, setFeaturedImagePublicId] = useState<string>(
    String(initial?.featuredImagePublicId ?? "")
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(file: File) {
    const ONE_MB = 1024 * 1024;
    if (file.size >= ONE_MB) {
      setImageError("Image must be under 1 MB.");
      return;
    }
    setUploadingImage(true);
    setImageError(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.upload<{ success: boolean; data: UploadedImage }>(
        "/admin/blogs/upload",
        fd
      );
      if (!res?.data?.url) throw new Error("Upload succeeded but no URL returned.");
      setFeaturedImage(res.data.url);
      setFeaturedImagePublicId(res.data.publicId);
    } catch (err) {
      setImageError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  function removeImage() {
    setFeaturedImage("");
    setFeaturedImagePublicId("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSaving(true);
    setError(null);

    const payload = {
      title,
      titleHi,
      slug: slug || undefined,
      excerpt,
      excerptHi,
      category,
      categoryHi,
      author,
      authorHi,
      content,
      contentHi,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      featuredImage,
      featuredImagePublicId,
      isFeatured,
      seoTitle,
      seoDescription,
      status,
      publishedAt: publishedAt ? new Date(publishedAt) : undefined,
    };

    try {
      if (mode === "create") {
        await api.post("/admin/blogs", payload);
      } else {
        const id = String(initial?._id ?? initial?.id ?? "");
        if (!id) throw new Error("Missing record ID");
        await api.patch(`/admin/blogs/${id}`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed.");
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal" style={{ maxWidth: 820 }}>
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {mode === "create" ? "New blog post" : "Edit blog post"}
          </h2>
        </div>
        <form
          className="admin-modal-body admin-form"
          onSubmit={handleSubmit}
          style={{ maxHeight: "80vh", overflowY: "auto" }}
        >
          {/* FEATURED IMAGE */}
          <div className="admin-form-group">
            <label className="admin-form-label">Featured Image</label>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {featuredImage ? (
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <img
                    src={featuredImage}
                    alt=""
                    style={{
                      width: 180,
                      height: 120,
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      display: "block",
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border: 0,
                      background: "rgba(15,23,42,0.75)",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                    aria-label="Remove image"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    width: 180,
                    height: 120,
                    borderRadius: 8,
                    border: "2px dashed var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--muted)",
                    fontSize: 12,
                    flexShrink: 0,
                  }}
                >
                  No image
                </div>
              )}
              <div style={{ flex: 1 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={uploadingImage || saving}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage || saving}
                >
                  <Upload size={14} style={{ marginRight: 6 }} />
                  {uploadingImage
                    ? "Uploading…"
                    : featuredImage
                    ? "Replace image"
                    : "Upload image"}
                </button>
                <p className="admin-form-help" style={{ marginTop: 6 }}>
                  PNG, JPG, WebP — under 1 MB
                </p>
                {imageError && (
                  <p className="admin-form-error" style={{ marginTop: 6 }} role="alert">
                    {imageError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* TITLES */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="title">
              Title (English) *
            </label>
            <input
              id="title"
              className="admin-form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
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
            />
          </div>

          {/* SLUG */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="slug">
              Slug
            </label>
            <input
              id="slug"
              className="admin-form-input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="my-blog-post"
            />
          </div>

          {/* EXCERPTS — both languages */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="excerpt">
              Excerpt (English)
            </label>
            <textarea
              id="excerpt"
              className="admin-form-textarea"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              style={{ minHeight: 70 }}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="excerptHi">
              Excerpt (Hindi)
            </label>
            <textarea
              id="excerptHi"
              className="admin-form-textarea"
              value={excerptHi}
              onChange={(e) => setExcerptHi(e.target.value)}
              style={{ minHeight: 70 }}
            />
          </div>

          {/* CATEGORIES — both languages */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="category">
              Category (English)
            </label>
            <input
              id="category"
              className="admin-form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Organization, Seva, Culture"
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
              placeholder="संगठन, सेवा, संस्कृति"
            />
          </div>

          {/* AUTHORS — both languages */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="author">
              Author (English)
            </label>
            <input
              id="author"
              className="admin-form-input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Admin"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="authorHi">
              Author (Hindi)
            </label>
            <input
              id="authorHi"
              className="admin-form-input"
              value={authorHi}
              onChange={(e) => setAuthorHi(e.target.value)}
              placeholder="प्रशासक"
            />
          </div>

          {/* CONTENT — both languages */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="content">
              Content (English)
            </label>
            <textarea
              id="content"
              className="admin-form-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ minHeight: 160 }}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="contentHi">
              Content (Hindi)
            </label>
            <textarea
              id="contentHi"
              className="admin-form-textarea"
              value={contentHi}
              onChange={(e) => setContentHi(e.target.value)}
              style={{ minHeight: 160 }}
            />
          </div>

          {/* TAGS */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="tags">
              Tags
            </label>
            <input
              id="tags"
              className="admin-form-input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="comma, separated, tags"
            />
          </div>

          {/* PUBLISH */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              className="admin-form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="publishedAt">
              Published at
            </label>
            <input
              id="publishedAt"
              className="admin-form-input"
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </div>

          {/* FEATURED FLAG */}
          <div className="admin-form-group">
            <label
              className="admin-form-label"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured post (pinned to top of blog page)
            </label>
          </div>

          {/* SEO */}
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="seoTitle">
              SEO Title
            </label>
            <input
              id="seoTitle"
              className="admin-form-input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="seoDescription">
              SEO Description
            </label>
            <textarea
              id="seoDescription"
              className="admin-form-textarea"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              style={{ minHeight: 70 }}
            />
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
              disabled={saving || uploadingImage}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving || uploadingImage}
            >
              {saving ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// View modal — updated to show the new fields
// ---------------------------------------------------------------------------
function BlogViewModal({
  row,
  onClose,
}: {
  row: BlogRow;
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
        style={{ maxWidth: 720 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">{String(row.title ?? "Blog post")}</h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="admin-modal-body">
          {row.featuredImage && (
            <img
              src={String(row.featuredImage)}
              alt=""
              style={{
                width: "100%",
                maxHeight: 280,
                objectFit: "cover",
                borderRadius: 8,
                marginBottom: 16,
              }}
            />
          )}
          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "160px 1fr",
              gap: "10px 16px",
              margin: 0,
              fontSize: 13,
            }}
          >
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Title (EN)</dt>
            <dd style={{ margin: 0 }}>{String(row.title ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Title (HI)</dt>
            <dd style={{ margin: 0 }}>{String(row.titleHi ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Slug</dt>
            <dd style={{ margin: 0 }}>{String(row.slug ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Category (EN)</dt>
            <dd style={{ margin: 0 }}>{String(row.category ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Category (HI)</dt>
            <dd style={{ margin: 0 }}>{String(row.categoryHi ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Author (EN)</dt>
            <dd style={{ margin: 0 }}>{String(row.author ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Author (HI)</dt>
            <dd style={{ margin: 0 }}>{String(row.authorHi ?? "—")}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Status</dt>
            <dd style={{ margin: 0 }}>
              <span
                className={`admin-badge ${
                  row.status === "PUBLISHED"
                    ? "admin-badge-success"
                    : "admin-badge-warning"
                }`}
              >
                {row.status === "PUBLISHED" ? "Published" : "Draft"}
              </span>
            </dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Featured</dt>
            <dd style={{ margin: 0 }}>{row.isFeatured ? "Yes" : "No"}</dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Published at</dt>
            <dd style={{ margin: 0 }}>
              {row.publishedAt
                ? new Date(String(row.publishedAt)).toLocaleString()
                : "—"}
            </dd>
            <dt style={{ color: "var(--muted)", fontWeight: 600 }}>Tags</dt>
            <dd style={{ margin: 0 }}>
              {Array.isArray(row.tags) && row.tags.length > 0
                ? (row.tags as string[]).join(", ")
                : "—"}
            </dd>
          </dl>
          {row.excerpt && (
            <>
              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--border)",
                  margin: "16px 0",
                }}
              />
              <h4 style={{ margin: "0 0 6px", fontSize: 13 }}>Excerpt (EN)</h4>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7 }}>
                {String(row.excerpt)}
              </p>
            </>
          )}
          {row.excerptHi && (
            <>
              <h4 style={{ margin: "12px 0 6px", fontSize: 13 }}>Excerpt (HI)</h4>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7 }}>
                {String(row.excerptHi)}
              </p>
            </>
          )}
          {row.content && (
            <>
              <hr
                style={{
                  border: 0,
                  borderTop: "1px solid var(--border)",
                  margin: "16px 0",
                }}
              />
              <h4 style={{ margin: "0 0 6px", fontSize: 13 }}>Content (EN)</h4>
              <p
                style={{
                  margin: 0,
                  whiteSpace: "pre-line",
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                {String(row.content)}
              </p>
            </>
          )}
          {row.contentHi && (
            <>
              <h4 style={{ margin: "12px 0 6px", fontSize: 13 }}>Content (HI)</h4>
              <p
                style={{
                  margin: 0,
                  whiteSpace: "pre-line",
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                {String(row.contentHi)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}