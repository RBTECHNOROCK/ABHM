"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, AlertCircle } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import Toast from "@/components/admin/Toast";

interface GalleryItem {
  _id: string;
  title: string;
  description?: string;
  imageUrl: string;
  album?: string;
  status: "DRAFT" | "PUBLISHED";
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", imageUrl: "", album: "", status: "DRAFT" });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/gallery", { credentials: "include" });
      const json = await res.json();
      if (json.success) setItems(json.data);
      else setError(json.error ?? "Failed to load");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.title || !form.imageUrl) {
      setToast({ msg: "Title and image URL are required", tone: "error" });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) setToast({ msg: json.error ?? "Save failed", tone: "error" });
      else {
        setToast({ msg: "Item added", tone: "success" });
        setShowForm(false);
        setForm({ title: "", imageUrl: "", album: "", status: "DRAFT" });
        load();
      }
    } catch { setToast({ msg: "Network error", tone: "error" }); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Gallery" subtitle="Manage published images"
        action={
          <button onClick={() => setShowForm(true)} style={{
            display: "flex", gap: 8, alignItems: "center",
            padding: "10px 16px", borderRadius: 8,
            background: "#0f172a", color: "#fff", border: 0,
            cursor: "pointer", fontSize: 14,
          }}><Plus size={16} /> Add Image</button>
        }
      />

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: 12,
                      borderRadius: 8, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading…</div>
      ) : items.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb",
                      borderRadius: 12, padding: 40, textAlign: "center",
                      color: "#64748b" }}>No images yet</div>
      ) : (
        <div style={{ display: "grid",
                      gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
                      gap: 16 }}>
          {items.map((g) => (
            <div key={g._id} style={{ background: "#fff", border: "1px solid #e5e7eb",
                                      borderRadius: 12, overflow: "hidden" }}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "4/3" }}>
                {/* use plain <img> to avoid next/image domain config */}
                <img src={g.imageUrl} alt={g.title}
                     style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ padding: 12 }}>
                <strong style={{ display: "block", fontSize: 14 }}>{g.title}</strong>
                <small style={{ color: "#64748b" }}>{g.status}</small>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
          zIndex: 80, display: "flex", alignItems: "center",
          justifyContent: "center", padding: 16,
        }}>
          <div style={{ background: "#fff", borderRadius: 12, maxWidth: 480,
                        width: "100%", padding: 24 }}>
            <h2 style={{ marginTop: 0 }}>Add Image</h2>
            {(["title", "imageUrl", "album"] as const).map((f) => (
              <div key={f} style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4,
                                textTransform: "capitalize" }}>{f}</label>
                <input value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                       style={{ width: "100%", padding: 10, borderRadius: 8,
                                border: "1px solid #e5e7eb", boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                      style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}>
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowForm(false)} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8,
                               border: "1px solid #e5e7eb", background: "#fff",
                               cursor: "pointer" }}>Cancel</button>
              <button onClick={save} disabled={busy}
                      style={{ padding: "10px 16px", borderRadius: 8, border: 0,
                               background: "#0f172a", color: "#fff",
                               cursor: busy ? "wait" : "pointer" }}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast?.msg ?? null} tone={toast?.tone} onClose={() => setToast(null)} />
    </div>
  );
}