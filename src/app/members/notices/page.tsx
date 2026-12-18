"use client";

import { useEffect, useState } from "react";
import { Bell, Calendar, Download } from "lucide-react";

interface Notice {
  _id: string;
  title: string;
  titleHi?: string;
  body?: string;
  bodyHi?: string;
  category?: string;
  attachmentUrl?: string;
  createdAt: string;
  publishAt?: string;
}

export default function MemberNoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "/api/v1"}/notices?limit=50`,
      { credentials: "include", cache: "no-store" }
    )
      .then((r) => r.json())
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data)) {
          setNotices(payload.data);
        }
      })
      .catch((err) => setError(err?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ textAlign: "center", padding: 60 }}>Loading...</p>;
  if (error) return <p style={{ textAlign: "center", padding: 60, color: "#dc2626" }}>{error}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 22, color: "#15274B", marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
        <Bell size={22} />
        Notices
      </h1>

      {notices.length === 0 ? (
        <div style={{ background: "#fff", borderRadius: 12, padding: 40, textAlign: "center", color: "#64748b", border: "1px solid #e5eaf1" }}>
          No notices available.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {notices.map((n) => (
            <div key={n._id} style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5eaf1", padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                {n.category && (
                  <span style={{ background: "#fff7ed", color: "#E87B27", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                    {n.category}
                  </span>
                )}
                <span style={{ fontSize: 12, color: "#94a3b8", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Calendar size={12} />
                  {new Date(n.publishAt || n.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: 16, color: "#15274B", fontWeight: 700 }}>
                {n.titleHi || n.title}
              </h3>
              {n.body && (
                <p style={{ margin: 0, fontSize: 14, color: "#475569", lineHeight: 1.7, whiteSpace: "pre-line" }}>
                  {n.body}
                </p>
              )}
              {n.attachmentUrl && (
                <a
                  href={n.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 12,
                    color: "#E87B27",
                    fontWeight: 700,
                    fontSize: 13,
                    textDecoration: "none",
                  }}
                >
                  <Download size={14} />
                  Download Attachment
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}