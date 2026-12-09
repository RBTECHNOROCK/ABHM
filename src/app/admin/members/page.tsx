"use client";

import { useMemo, useState } from "react";
import { Search, Users, MapPin, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import { members } from "@/data/members";

export default function MembersPage() {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const searchLower = q.toLowerCase();
      const matchesSearch =
        !q ||
        m.name.en.toLowerCase().includes(searchLower) ||
        m.name.hi.includes(q) ||
        m.location.en.toLowerCase().includes(searchLower) ||
        m.location.hi.includes(q) ||
        m.role.en.toLowerCase().includes(searchLower) ||
        m.role.hi.includes(q);

      const matchesLevel = !level || m.level.en === level;
      return matchesSearch && matchesLevel;
    });
  }, [q, level]);

  return (
    <div>
      <PageHeader
        title="Members"
        subtitle={`${members.length} members and office bearers`}
      />

      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 20,
          flexWrap: "wrap",
          background: "#fff",
          padding: 16,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
        }}
      >
        <div style={{ position: "relative", flex: "1 1 300px" }}>
          <Search
            size={16}
            style={{ position: "absolute", top: 12, left: 12, color: "#94a3b8" }}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, location, or role..."
            style={{
              width: "100%",
              padding: "10px 12px 10px 36px",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              fontSize: 14,
              boxSizing: "border-box",
            }}
          />
        </div>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          style={{
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            fontSize: 14,
            minWidth: 160,
          }}
        >
          <option value="">All Levels</option>
          <option value="National">National</option>
          <option value="State">State</option>
          <option value="District">District</option>
        </select>
      </div>

      {/* Count */}
      <p style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
        Showing <strong>{filtered.length}</strong> of{" "}
        <strong>{members.length}</strong> members
      </p>

      {/* Members Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: 60,
            background: "#fff",
            borderRadius: 12,
            border: "1px dashed #cbd5e1",
            color: "#64748b",
          }}
        >
          <Users size={32} style={{ margin: "0 auto 12px" }} />
          <p style={{ margin: 0 }}>No members found matching your criteria.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {filtered.map((member) => (
            <div
              key={member.id}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              {/* Photo */}
              <div
                style={{
                  width: "100%",
                  height: 180,
                  background: "#f1f5f9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name.en}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center 20%",
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        parent.innerHTML =
                          '<div style="color:#94a3b8;font-size:14px;">Photo unavailable</div>';
                      }
                    }}
                  />
                ) : (
                  <Users size={40} color="#94a3b8" />
                )}
              </div>

              {/* Info */}
              <div style={{ padding: 16 }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    background:
                      member.level.en === "National" ? "#dbeafe" : "#fef3c7",
                    color:
                      member.level.en === "National" ? "#1e40af" : "#92400e",
                    padding: "3px 10px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  <ShieldCheck size={11} />
                  {member.level.en}
                </span>

                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#0f172a",
                    margin: "0 0 4px",
                    lineHeight: 1.3,
                  }}
                >
                  {member.name.en}
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "#64748b",
                    margin: "0 0 10px",
                    lineHeight: 1.4,
                  }}
                >
                  {member.name.hi}
                </p>

                <div
                  style={{
                    fontSize: 12,
                    color: "#475569",
                    marginBottom: 6,
                    fontWeight: 600,
                  }}
                >
                  {member.role.en}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <MapPin size={12} />
                  {member.location.en}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}