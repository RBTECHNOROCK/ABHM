"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
  User,
  CreditCard,
  Calendar,
  Bell,
  FileText,
  ArrowRight,
  AlertCircle,
  Download,
} from "lucide-react";
import { api } from "@/lib/api";
import { useMemberContext } from "../layout";

interface Appointment {
  _id: string;
  role: string;
  roleHi?: string;
  level: string;
  levelHi?: string;
  state?: string;
  stateHi?: string;
  district?: string;
  districtHi?: string;
  startDate: string;
  endDate?: string;
  status: "PENDING" | "ACTIVE" | "REVOKED" | "EXPIRED";
}

type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  memberNo?: string;
  phone?: string;
  photoUrl?: string;
  district?: string;
  state?: string;
  designation?: string;
  planName?: string;
  validFrom?: string;
  validUntil?: string;
  approvalStatus?: ApprovalStatus;
  approvalNote?: string;
}

function formatDate(d: string | undefined | null): string {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function MemberDashboardPage() {
  const { paymentInfo, isPaid, notices } = useMemberContext();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get<{ success: boolean; data: SessionUser }>("/auth/me"),
      api.get<{
        success: boolean;
        data: { appointments: Appointment[]; cardUnlocked: boolean };
      }>("/members/me/appointments"),
    ])
      .then(([meRes, apptRes]) => {
        if (!active) return;
        if (meRes?.success && meRes.data) setUser(meRes.data);
        if (apptRes?.success && apptRes.data) {
          setAppointments(apptRes.data.appointments || []);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <p style={{ textAlign: "center", padding: 60, color: "#64748b" }}>
        Loading...
      </p>
    );
  }

  if (error) {
    return (
      <p style={{ textAlign: "center", padding: 60, color: "#dc2626" }}>
        {error}
      </p>
    );
  }

  const activeAppointment = appointments.find((a) => a.status === "ACTIVE");
  const hasActiveAppointment = Boolean(activeAppointment);

  const approvalStatus = user?.approvalStatus || "APPROVED";
  const isApproved = approvalStatus === "APPROVED";
  const isPending = approvalStatus === "PENDING";
  const isRejected = approvalStatus === "REJECTED";

  // Lock rules: payment + active appointment + admin approval all required
  const idCardUnlocked = isPaid && hasActiveAppointment && isApproved;
  const letterUnlocked = isPaid && hasActiveAppointment && isApproved;

  const planName = user?.planName || paymentInfo?.planName || "";
  const hasPlan = Boolean(planName);

  const latestNotices = notices.slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Welcome card */}
      <div
        style={{
          background: "linear-gradient(135deg, #15274B, #243e70)",
          color: "#fff",
          borderRadius: 14,
          padding: "24px 28px",
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {user?.photoUrl ? (
            <img
              src={user.photoUrl}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <User size={32} color="#fff" />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
            Welcome, {user?.name || "Member"}!
          </div>
          <div
            style={{
              fontSize: 13,
              opacity: 0.85,
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            {user?.memberNo && <span>Member No: {user.memberNo}</span>}
            {user?.memberNo && hasPlan && (
              <span style={{ opacity: 0.5 }}>·</span>
            )}
            {hasPlan ? (
              <span
                style={{
                  background: "rgba(232,123,39,0.25)",
                  padding: "2px 10px",
                  borderRadius: 20,
                  fontWeight: 700,
                  color: "#FCD34D",
                }}
              >
                {planName}
              </span>
            ) : (
              <Link
                href="/members/plans"
                style={{
                  color: "#FCD34D",
                  fontWeight: 700,
                  textDecoration: "underline",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                No plan selected — choose one <ArrowRight size={12} />
              </Link>
            )}
          </div>
          {activeAppointment && (
            <div style={{ fontSize: 13, marginTop: 6, opacity: 0.9 }}>
              <strong>
                {activeAppointment.roleHi || activeAppointment.role}
              </strong>
              {activeAppointment.districtHi || activeAppointment.stateHi
                ? ` — ${[
                    activeAppointment.districtHi || activeAppointment.district,
                    activeAppointment.stateHi || activeAppointment.state,
                  ]
                    .filter(Boolean)
                    .join(", ")}`
                : ""}
            </div>
          )}
        </div>
        <Link
          href="/members/profile"
          style={{
            padding: "8px 16px",
            background: "rgba(255,255,255,0.15)",
            color: "#fff",
            borderRadius: 8,
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          Edit Profile
        </Link>
      </div>

      {/* ---------- STATUS BANNERS ---------- */}
      {/* Order matters — only the first matching banner is shown.
          REJECTED > payment pending > approval pending > active */}

      {isRejected && (
        <div
          role="alert"
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 12,
            padding: "20px 24px",
            display: "flex",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <XCircle
            size={28}
            color="#b91c1c"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#991b1b" }}>
              Application Rejected
            </div>
            <div style={{ fontSize: 13, color: "#7f1d1d", marginTop: 4 }}>
              Your membership application was rejected.{" "}
              {user?.approvalNote
                ? `Reason: ${user.approvalNote}`
                : "Please contact the organization for details."}
            </div>
          </div>
        </div>
      )}

      {!isRejected && !isPaid && (
        <div
          style={{
            background: "#fef3c7",
            border: "1px solid #fcd34d",
            borderRadius: 12,
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
          }}
        >
          <AlertCircle
            size={28}
            color="#b45309"
            style={{ flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#92400e" }}>
              {hasPlan
                ? `Payment Required — ${planName}`
                : "Complete Your Membership"}
            </div>
            <div style={{ fontSize: 13, color: "#78350f", marginTop: 4 }}>
              {hasPlan ? (
                <>
                  Your membership plan <strong>{planName}</strong> is{" "}
                  <strong>
                    {(paymentInfo?.paymentStatus || "PENDING").toLowerCase()}
                  </strong>
                  . Complete payment to unlock your ID card, appointment letter,
                  and plan upgrades.
                </>
              ) : (
                <>
                  You haven't selected a membership plan yet. Choose a plan and
                  complete payment to unlock all member features.
                </>
              )}
            </div>
          </div>
          <Link
            href="/members/plans"
            style={{
              padding: "10px 18px",
              background: "#E87B27",
              color: "#fff",
              borderRadius: 8,
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 700,
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {hasPlan ? "Complete Payment" : "Select Plan"}
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {!isRejected && isPaid && isPending && (
        <div
          role="status"
          style={{
            background: "#fef3c7",
            border: "1px solid #fcd34d",
            borderRadius: 12,
            padding: "20px 24px",
            display: "flex",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <Clock
            size={28}
            color="#b45309"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#92400e" }}>
              Waiting for Admin Approval
            </div>
            <div style={{ fontSize: 13, color: "#78350f", marginTop: 4 }}>
              Your payment is received. An admin will review and approve your
              membership shortly. Your ID card, appointment letter and
              membership certificate will unlock once approved.
            </div>
          </div>
        </div>
      )}

      {isApproved && isPaid && hasPlan && (
        <div
          style={{
            background: "#dcfce7",
            border: "1px solid #86efac",
            borderRadius: 10,
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
            color: "#166534",
            fontWeight: 600,
          }}
        >
          <CheckCircle size={18} />
          <span>
            Your <strong>{planName}</strong> membership is active
            {user?.validUntil
              ? ` — valid until ${formatDate(user.validUntil)}`
              : user?.validFrom
              ? ` — valid from ${formatDate(user.validFrom)}`
              : ""}
            .
          </span>
        </div>
      )}

      {/* Quick actions */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
        }}
      >
        <Link href="/members/id-card" style={quickCardStyle}>
          <div style={iconBoxStyle}>
            <CreditCard
              size={22}
              color={idCardUnlocked ? "#E87B27" : "#94a3b8"}
            />
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: idCardUnlocked ? "#15274B" : "#94a3b8",
                marginBottom: 4,
              }}
            >
              {idCardUnlocked ? "View ID Card" : "ID Card (Locked)"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {idCardUnlocked
                ? "Download & print"
                : isRejected
                ? "Application rejected"
                : !isPaid
                ? "Payment pending"
                : !isApproved
                ? "Approval pending"
                : "No active appointment"}
            </div>
          </div>
        </Link>

        <Link href="/members/appointments" style={quickCardStyle}>
          <div style={iconBoxStyle}>
            <FileText
              size={22}
              color={letterUnlocked ? "#E87B27" : "#94a3b8"}
            />
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: letterUnlocked ? "#15274B" : "#94a3b8",
                marginBottom: 4,
              }}
            >
              {letterUnlocked ? "Appointment Letter" : "Letter (Locked)"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {letterUnlocked
                ? "View official letter"
                : isRejected
                ? "Application rejected"
                : !isPaid
                ? "Payment pending"
                : !isApproved
                ? "Approval pending"
                : "No active appointment"}
            </div>
          </div>
        </Link>

        <Link href="/members/plans" style={quickCardStyle}>
          <div style={iconBoxStyle}>
            <Calendar size={22} color="#E87B27" />
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: "#15274B",
                marginBottom: 4,
              }}
            >
              Membership Plans
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {hasPlan ? planName : "No plan selected"}
            </div>
          </div>
        </Link>

        <Link href="/members/notices" style={quickCardStyle}>
          <div style={iconBoxStyle}>
            <Bell size={22} color="#E87B27" />
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: "#15274B",
                marginBottom: 4,
              }}
            >
              Notices
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {notices.length > 0
                ? `${notices.length} announcement${notices.length > 1 ? "s" : ""}`
                : "Organization announcements"}
            </div>
          </div>
        </Link>
      </div>

      {/* Appointments list */}
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          border: "1px solid #e5eaf1",
          padding: 24,
        }}
      >
        <h2 style={{ margin: "0 0 16px", fontSize: 18, color: "#15274B" }}>
          Your Appointments
        </h2>
        {appointments.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
            No appointments yet. An admin can assign you a role.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {appointments.map((a) => (
              <div
                key={a._id}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                  padding: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                {a.status === "ACTIVE" && (
                  <CheckCircle size={20} color="#15803d" />
                )}
                {a.status === "PENDING" && (
                  <Clock size={20} color="#b45309" />
                )}
                {a.status === "REVOKED" && (
                  <XCircle size={20} color="#dc2626" />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "#15274B" }}>
                    {a.roleHi || a.role}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#64748b",
                      marginTop: 4,
                      display: "flex",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <span>{a.levelHi || a.level}</span>
                    {(a.district || a.state) && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <MapPin size={12} />
                        {[a.districtHi || a.district, a.stateHi || a.state]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    )}
                    <span>From {formatDate(a.startDate)}</span>
                  </div>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 800,
                    background:
                      a.status === "ACTIVE"
                        ? "#dcfce7"
                        : a.status === "PENDING"
                        ? "#fef3c7"
                        : "#fee2e2",
                    color:
                      a.status === "ACTIVE"
                        ? "#166534"
                        : a.status === "PENDING"
                        ? "#92400e"
                        : "#991b1b",
                  }}
                >
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notices section */}
      {latestNotices.length > 0 && (
        <section
          style={{
            background: "#fff",
            borderRadius: 14,
            border: "1px solid #e5eaf1",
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
            <h2
              style={{
                margin: 0,
                fontSize: 18,
                color: "#15274B",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Bell size={20} color="#E87B27" />
              Notices
            </h2>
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
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {latestNotices.map((n) => (
              <div
                key={n._id}
                style={{
                  padding: "14px 16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 8,
                    flexWrap: "wrap",
                  }}
                >
                  {n.category && (
                    <span
                      style={{
                        padding: "3px 10px",
                        background: "#fff7ed",
                        color: "#E87B27",
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {n.category}
                    </span>
                  )}
                  <span
                    style={{
                      fontSize: 12,
                      color: "#94a3b8",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Calendar size={12} />
                    {new Date(n.publishAt || n.createdAt).toLocaleDateString(
                      "en-IN",
                      { day: "2-digit", month: "short", year: "numeric" }
                    )}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#15274B",
                    marginBottom: 6,
                  }}
                >
                  {n.titleHi || n.title}
                </div>
                {n.body && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "#475569",
                      lineHeight: 1.6,
                      whiteSpace: "pre-line",
                    }}
                  >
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
                      gap: 5,
                      marginTop: 10,
                      color: "#E87B27",
                      fontWeight: 700,
                      fontSize: 12,
                      textDecoration: "none",
                    }}
                  >
                    <Download size={13} />
                    Download Attachment
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const quickCardStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  padding: 18,
  background: "#fff",
  border: "1px solid #e5eaf1",
  borderRadius: 12,
  textDecoration: "none",
  transition: "all 0.15s",
};

const iconBoxStyle: React.CSSProperties = {
  width: 46,
  height: 46,
  borderRadius: 10,
  background: "#fff7ed",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};