// src/app/members/appointments/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Lock, Printer, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { useMemberContext } from "../layout";

interface Appointment {
  _id: string;
  role: string;
  roleHi?: string;
  customRole?: string;
  customRoleHi?: string;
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
  letterNo?: string;
  letterIssuedAt?: string;
  note?: string;
  isActiveNow?: boolean;
  letterAvailable?: boolean;
}

interface SessionUser {
  id: string;
  name: string;
  email: string;
  memberNo?: string;
  phone?: string;
}

interface AppointmentsResponse {
  success: boolean;
  data: {
    appointments: Appointment[];
    cardUnlocked: boolean;
    activeAppointment: Appointment | null;
  };
}

function formatDateHi(value?: string | null): string {
  if (!value) return "................";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "................";
  return new Intl.DateTimeFormat("hi-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function roleHiOf(appointment: Appointment): string {
  if (appointment.role === "OTHER") {
    return appointment.customRoleHi || appointment.customRole || "";
  }
  return appointment.roleHi || appointment.role || "";
}

export default function MemberAppointmentsPage() {
  const { paymentInfo, isPaid } = useMemberContext();
  const [active, setActive] = useState<Appointment | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; data: SessionUser }>("/auth/me"),
      api.get<AppointmentsResponse>("/members/me/appointments"),
    ])
      .then(([meRes, appointmentRes]) => {
        if (meRes?.success && meRes.data) setUser(meRes.data);
        if (appointmentRes?.success && appointmentRes.data) {
          setActive(appointmentRes.data.activeAppointment || null);
        }
      })
      .catch((err) => setError(err?.message || "Failed to load appointment"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="appointment-state">Loading appointment letter...</p>;
  }

  if (error) {
    return <p className="appointment-state appointment-error">{error}</p>;
  }

  if (!isPaid) {
    return (
      <div className="appointment-gate">
        <div className="appointment-gate-card payment-gate">
          <Lock size={52} />
          <h2>Appointment Letter Locked</h2>
          <p>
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

  if (!active) {
    return (
      <div className="appointment-gate">
        <div className="appointment-gate-card">
          <FileText size={52} />
          <h2>No Active Appointment</h2>
          <p>
            You don't have an active appointment yet. An administrator will
            assign your role — then your appointment letter will appear here.
          </p>
        </div>
      </div>
    );
  }

  const letterNumber = active.letterNo || "ABHM/BH-AL/........";
  const issueDate = formatDateHi(active.letterIssuedAt || active.approvedAt);
  const memberName = user?.name || "................................";
  const post = roleHiOf(active) || "................................";
  const district =
    active.districtHi || active.district || "................................";
  const state =
    active.stateHi || active.state || "................................";

  return (
    <main className="appointment-page">
      <div className="appointment-toolbar">
        <div>
          <h1>Appointment Letter</h1>
          <p>Your official ABHM appointment letter</p>
        </div>
        <button
          type="button"
          className="appointment-print-button"
          onClick={() => window.print()}
        >
          <Printer size={17} />
          Print / Save PDF
        </button>
      </div>

      {/* Keep this image in public/images/appointment-letter-template.png */}
      <section
        id="abhm-appointment-letter"
        className="appointment-paper"
        aria-label="ABHM appointment letter"
      >
        <img
          className="appointment-template"
          src="/images/appointment-letter-template.png"
          alt="Akhil Bharatiya Hindu Mahasabha appointment letter design"
        />

        {/* These fields sit over the dotted blanks in the original PDF. */}
        <div className="letter-overlay letter-reference">
          पत्रांक : {letterNumber}
        </div>
        <div className="letter-overlay letter-date">{`दिनांक : ${issueDate}`}</div>

        <div className="letter-overlay letter-name">{memberName}</div>
        <div className="letter-overlay letter-post">{post}</div>
        <div className="letter-overlay letter-district">{district}</div>
        <div className="letter-overlay letter-state">{state}</div>
      </section>

      <style jsx global>{`
        .appointment-page {
          width: 100%;
          max-width: 920px;
          margin: 20px auto 40px;
          padding: 0 16px;
          box-sizing: border-box;
        }

        .appointment-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .appointment-toolbar h1 {
          margin: 0;
          color: #15274b;
          font-size: 22px;
          font-weight: 800;
        }

        .appointment-toolbar p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .appointment-print-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 8px;
          padding: 11px 17px;
          background: #e87524;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .appointment-print-button:hover {
          background: #cf5e15;
        }

        .appointment-paper {
          position: relative;
          width: 100%;
          max-width: 794px;
          margin: 0 auto;
          aspect-ratio: 595.5 / 842.25;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.12);
          color: #111;
          font-family:
            "Noto Sans Devanagari", "Nirmala UI", "Mangal", sans-serif;
        }

        .appointment-template {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
          object-fit: fill;
        }

        .letter-overlay {
          position: absolute;
          z-index: 2;
          box-sizing: border-box;
          overflow: hidden;
          white-space: nowrap;
          background: #fff;
          color: #111;
          font-size: clamp(10px, 1.8vw, 14px);
          font-weight: 600;
          line-height: 1.35;
          padding: 0 2px;
        }

        /* Reference and date replace the dotted blanks in the PDF header. */
        .letter-reference {
          left: 5.2%;
          top: 20.7%;
          width: 30%;
          height: 2.25%;
        }

        .letter-date {
          left: 72.5%;
          top: 20.6%;
          width: 24%;
          height: 2.25%;
        }

        /* Member details align with the four dotted lines in the source PDF. */
        .letter-name {
          left: 23%;
          top: 34.7%;
          width: 59%;
          height: 2.25%;
        }

        .letter-post {
          left: 23%;
          top: 36.8%;
          width: 59%;
          height: 2.25%;
        }

        .letter-district {
          left: 23%;
          top: 39.2%;
          width: 59%;
          height: 2.25%;
        }

        .letter-state {
          left: 23%;
          top: 41.2%;
          width: 59%;
          height: 2.25%;
        }

        .appointment-state {
          padding: 60px 20px;
          text-align: center;
          color: #475569;
        }

        .appointment-error {
          color: #dc2626;
        }

        .appointment-gate {
          max-width: 720px;
          margin: 40px auto;
          padding: 0 20px;
        }

        .appointment-gate-card {
          padding: 44px 32px;
          border: 2px dashed #cbd5e1;
          border-radius: 16px;
          background: #f8fafc;
          color: #64748b;
          text-align: center;
        }

        .appointment-gate-card svg {
          margin-bottom: 14px;
          color: #94a3b8;
        }

        .appointment-gate-card h2 {
          margin: 0 0 8px;
          color: #15274b;
          font-size: 22px;
        }

        .appointment-gate-card p {
          margin: 0;
          font-size: 14px;
          line-height: 1.7;
        }

        .payment-gate {
          border-color: #fcd34d;
          background: #fffbeb;
          color: #92400e;
        }

        .payment-gate svg {
          color: #b45309;
        }

        .payment-gate h2 {
          color: #92400e;
        }

        .payment-gate p {
          color: #78350f;
        }

        @media (max-width: 560px) {
          .appointment-page {
            padding: 0 8px;
          }

          .appointment-toolbar h1 {
            font-size: 19px;
          }

          .appointment-print-button {
            padding: 9px 12px;
            font-size: 12px;
          }

          .letter-overlay {
            font-size: clamp(7px, 1.8vw, 10px);
            padding: 0 1px;
          }
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }

          html,
          body {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #abhm-appointment-letter,
          #abhm-appointment-letter * {
            visibility: visible !important;
          }

          .appointment-page {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 210mm !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .appointment-toolbar {
            display: none !important;
          }

          .appointment-paper {
            width: 210mm !important;
            max-width: none !important;
            height: 297mm !important;
            aspect-ratio: auto !important;
            margin: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            page-break-after: avoid !important;
            break-inside: avoid !important;
          }

          .letter-overlay {
            font-size: 11pt !important;
          }
        }
      `}</style>
    </main>
  );
}
