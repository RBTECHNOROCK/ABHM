// src/app/members/appointments/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  Lock,
  Printer,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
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
  approvedAt?: string;
  note?: string;
}

interface SessionUser {
  id: string;
  name: string;
  email: string;
  memberNo?: string;
  phone?: string;
}

function formatDate(d: string | undefined | null): string {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function MemberAppointmentsPage() {
  const { paymentInfo, isPaid } = useMemberContext();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; data: SessionUser }>("/auth/me"),
      api.get<{ success: boolean; data: { appointments: Appointment[] } }>(
        "/members/me/appointments"
      ),
    ])
      .then(([meRes, apptRes]) => {
        if (meRes?.success && meRes.data) setUser(meRes.data);
        if (apptRes?.success && apptRes.data) {
          setAppointments(apptRes.data.appointments || []);
        }
      })
      .catch((err) => setError(err?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ textAlign: "center", padding: 60 }}>Loading...</p>;
  if (error) return <p style={{ textAlign: "center", padding: 60, color: "#dc2626" }}>{error}</p>;

  const active = appointments.find((a) => a.status === "ACTIVE");
  const hasActive = Boolean(active);

  // Payment gate
  if (!isPaid) {
    return (
      <div style={{ maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
        <div
          style={{
            background: "#fef3c7",
            border: "2px dashed #fcd34d",
            borderRadius: 16,
            padding: 48,
            textAlign: "center",
          }}
        >
          <Lock size={56} color="#b45309" style={{ marginBottom: 16 }} />
          <h2 style={{ margin: "0 0 8px", color: "#92400e", fontSize: 22 }}>
            Appointment Letter Locked
          </h2>
          <p style={{ color: "#78350f", fontSize: 14, margin: 0 }}>
            Your membership payment is{" "}
            <strong>
              {(paymentInfo?.paymentStatus || "PENDING").toLowerCase()}
            </strong>
            . Complete payment to unlock your official appointment letter.
          </p>
        </div>
      </div>
    );
  }

  if (!hasActive) {
    return (
      <div style={{ maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
        <div
          style={{
            background: "#f8fafc",
            border: "2px dashed #cbd5e1",
            borderRadius: 16,
            padding: 48,
            textAlign: "center",
          }}
        >
          <FileText size={56} color="#94a3b8" style={{ marginBottom: 16 }} />
          <h2 style={{ margin: "0 0 8px", color: "#15274B", fontSize: 22 }}>
            No Active Appointment
          </h2>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
            You don't have an active appointment yet. An administrator will
            assign your role — then your appointment letter will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "20px auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <h1 style={{ margin: 0, color: "#15274B", fontSize: 22 }}>
          Appointment Letter
        </h1>
        <button
          type="button"
          onClick={() => window.print()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            background: "#E87B27",
            color: "#fff",
            border: 0,
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          <Printer size={16} />
          Print
        </button>
      </div>

      {/* Letter */}
      <div
        id="abhm-appointment-letter"
        style={{
          background: "#fff",
          border: "1px solid #e5eaf1",
          borderRadius: 12,
          padding: 40,
        }}
      >
        <div
          style={{
            textAlign: "center",
            borderBottom: "2px solid #E87B27",
            paddingBottom: 20,
            marginBottom: 30,
          }}
        >
          <div style={{ fontSize: 13, color: "#E87B27", fontWeight: 700 }}>
            धर्मो रक्षति रक्षितः
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#15274B",
              margin: "6px 0",
            }}
          >
            अखिल भारतीय हिन्दू महासभा
          </div>
          <div style={{ fontSize: 13, color: "#64748b" }}>
            Akhil Bharatiya Hindu Mahasabha
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#15274B",
              marginTop: 14,
            }}
          >
            Appointment Letter
          </div>
        </div>

        <div style={{ lineHeight: 1.8, fontSize: 14, color: "#334155" }}>
          <p style={{ margin: "0 0 12px" }}>
            <strong>Date:</strong> {formatDate(active?.approvedAt || new Date().toISOString())}
          </p>
          <p style={{ margin: "0 0 12px" }}>
            <strong>Reference:</strong> APT-{active?._id.slice(-6).toUpperCase()}
          </p>
          <p style={{ margin: "0 0 20px" }}>
            <strong>To:</strong>
            <br />
            {user?.name || "Member"}
            {user?.memberNo ? ` (${user.memberNo})` : ""}
            <br />
            {user?.email || ""}
            {user?.phone ? ` · ${user.phone}` : ""}
          </p>

          <p style={{ margin: "0 0 20px" }}>
            Dear <strong>{user?.name || "Member"}</strong>,
          </p>

          <p style={{ margin: "0 0 20px" }}>
            This letter is to officially inform you that you have been appointed
            as{" "}
            <strong
              style={{
                color: "#E87B27",
                fontSize: 15,
              }}
            >
              {active?.roleHi || active?.role}
            </strong>{" "}
            {active?.levelHi || active?.level ? `(${active?.levelHi || active?.level})` : ""}{" "}
            of Akhil Bharatiya Hindu Mahasabha, effective from{" "}
            <strong>{formatDate(active?.startDate)}</strong>.
          </p>

          {(active?.districtHi || active?.district || active?.stateHi || active?.state) && (
            <p style={{ margin: "0 0 20px" }}>
              <strong>Location:</strong>{" "}
              {[
                active?.districtHi || active?.district,
                active?.stateHi || active?.state,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}

          <p style={{ margin: "0 0 20px" }}>
            Your responsibilities will include promoting the organization's
            mission, representing the organization in your area, and coordinating
            with the leadership team. We trust you will carry out your duties
            with dedication and integrity.
          </p>

          <p style={{ margin: "0 0 20px" }}>
            Please carry this letter and your official ID card when representing
            the organization.
          </p>

          <p style={{ margin: "0 0 40px" }}>
            We wish you all the best in your new role.
          </p>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#64748b" }}>With regards,</div>
            <div
              style={{
                marginTop: 40,
                borderTop: "1px solid #334155",
                paddingTop: 8,
                display: "inline-block",
                minWidth: 180,
                textAlign: "center",
              }}
            >
              <div style={{ fontWeight: 700 }}>Authorized Signatory</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>
                Akhil Bharatiya Hindu Mahasabha
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print CSS — only the letter prints */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #abhm-appointment-letter,
          #abhm-appointment-letter * {
            visibility: visible !important;
          }
          #abhm-appointment-letter {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
            border: 0;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}