"use client";

import Link from "next/link";
import { Bell, Calendar, ArrowRight } from "lucide-react";
import { useMemberContext } from "@/app/members/layout";

interface RecentNoticesProps {
  limit?: number;
  title?: string;
  showViewAll?: boolean;
}

export default function RecentNotices({
  limit = 3,
  title = "Recent Notices",
  showViewAll = true,
}: RecentNoticesProps) {
  const { notices, noticesLoading } = useMemberContext();

  if (noticesLoading) {
    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid #e5eaf1",
          borderRadius: 14,
          padding: 24,
        }}
      >
        <h3
          style={{
            margin: "0 0 16px",
            fontSize: 16,
            color: "#15274B",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Bell size={18} color="#E87B27" />
          {title}
        </h3>
        <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>
          Loading notices...
        </p>
      </div>
    );
  }

  const recent = notices.slice(0, limit);

  if (recent.length === 0) {
    return null; // or show empty state — return null to hide if no notices
  }

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5eaf1",
        borderRadius: 14,
        padding: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 16,
            color: "#15274B",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Bell size={18} color="#E87B27" />
          {title}
        </h3>
        {showViewAll && (
          <Link
            href="/members/notices"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              color: "#E87B27",
              fontWeight: 700,
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            View all <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {recent.map((n) => (
          <Link
            key={n._id}
            href="/members/notices"
            style={{
              display: "block",
              padding: "12px 14px",
              border: "1px solid #f1f5f9",
              borderRadius: 8,
              textDecoration: "none",
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 6,
                flexWrap: "wrap",
              }}
            >
              {n.category && (
                <span
                  style={{
                    padding: "2px 8px",
                    background: "#fff7ed",
                    color: "#E87B27",
                    borderRadius: 5,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  {n.category}
                </span>
              )}
              <span
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Calendar size={11} />
                {new Date(n.publishAt || n.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </span>
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#15274B",
                marginBottom: 4,
              }}
            >
              {n.titleHi || n.title}
            </div>
            {n.body && (
              <p
                style={{
                  margin: 0,
                  fontSize: 12,
                  color: "#64748b",
                  lineHeight: 1.5,
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {n.body}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}