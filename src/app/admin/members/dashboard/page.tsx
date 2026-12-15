"use client";

import { useEffect, useState } from "react";
import { Lock, CheckCircle, Clock, MapPin, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import IDCardPrintable, {
  type IDCardData,
} from "@/app/admin/id-cards/IDCardPrintable";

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

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  memberNo?: string | null;
  phone?: string | null;
  photoUrl?: string | null;
  district?: string | null;
  state?: string | null;
  designation?: string | null;
  level?: string | null;
  planName?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
}

function formatDate(d: string | undefined | null): string {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function MemberDashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cardUnlocked, setCardUnlocked] = useState(false);
  const [activeAppointment, setActiveAppointment] =
    useState<Appointment | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get<{ success: boolean; data: SessionUser }>("/auth/me"),
      api.get<{
        success: boolean;
        data: {
          appointments: Appointment[];
          cardUnlocked: boolean;
          activeAppointment: Appointment | null;
        };
      }>("/members/me/appointments"),
    ])
      .then(([meRes, apptRes]) => {
        if (!active) return;
        if (meRes?.success && meRes.data) {
          setUser(meRes.data);
        }
        if (apptRes?.success && apptRes.data) {
          setAppointments(apptRes.data.appointments || []);
          setCardUnlocked(Boolean(apptRes.data.cardUnlocked));
          setActiveAppointment(apptRes.data.activeAppointment || null);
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

  // Build the IDCardData object from user + activeAppointment
  const cardData: IDCardData = {
    id: user?.id || "",
    cardNo: user?.memberNo
      ? `ABHM/BH/${String(user.memberNo).replace(/^ABHM-/, "")}`
      : "ABHM/BH/____",
    name: user?.name || "",
    designation:
      activeAppointment?.roleHi ||
      activeAppointment?.role ||
      user?.designation ||
      "सदस्य",
    district:
      activeAppointment?.districtHi ||
      activeAppointment?.district ||
      user?.district ||
      "",
    state:
      activeAppointment?.stateHi ||
      activeAppointment?.state ||
      user?.state ||
      "",
    mobile: user?.phone || "",
    issueDate: formatDate(
      activeAppointment?.startDate || user?.validFrom || new Date().toISOString()
    ),
    validUntil:
      activeAppointment?.endDate
        ? formatDate(activeAppointment.endDate)
        : user?.validUntil
        ? formatDate(user.validUntil)
        : "आजीवन",
    photoUrl: user?.photoUrl || undefined,
    level: activeAppointment?.level || user?.level || "Member",
    isOrgRole: false,
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: "#64748b", marginBottom: 24 }}>
        Your appointments and ID card
      </p>

      {error && (
        <div
          style={{
            background: "#fee2e2",
            color: "#dc2626",
            padding: 12,
            borderRadius: 8,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {/* Appointments */}
      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>Your Appointments</h2>
        {appointments.length === 0 ? (
          <div
            style={{
              padding: 24,
              background: "#f8fafc",
              borderRadius: 8,
              textAlign: "center",
              color: "#64748b",
            }}
          >
            No appointments yet. An admin can assign you a role.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {appointments.map((a) => (
              <div
                key={a._id}
                style={{
                  background: "#fff",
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
                {a.status === "PENDING" && <Clock size={20} color="#b45309" />}
                {a.status === "REVOKED" && (
                  <XCircle size={20} color="#dc2626" />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{a.roleHi || a.role}</div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#64748b",
                      display: "flex",
                      gap: 12,
                    }}
                  >
                    <span>{a.levelHi || a.level}</span>
                    {(a.district || a.state) && (
                      <span
                        style={{
                          display: "flex",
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
                  </div>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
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
      </section>

      {/* ID Card */}
      <section>
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>Your ID Card</h2>
        {!cardUnlocked ? (
          <div
            style={{
              background: "#f8fafc",
              border: "2px dashed #cbd5e1",
              borderRadius: 12,
              padding: 40,
              textAlign: "center",
            }}
          >
            <Lock size={48} color="#94a3b8" style={{ marginBottom: 12 }} />
            <h3 style={{ margin: "0 0 8px" }}>ID Card Locked</h3>
            <p style={{ color: "#64748b", margin: 0 }}>
              Your ID card will be unlocked once an admin approves your
              appointment. If you have a pending appointment, it will appear
              above with a clock icon.
            </p>
          </div>
        ) : (
          <div>
            <p style={{ color: "#15803d", marginBottom: 16 }}>
              ✓ Your ID card is active. Print or download below.
            </p>
            <IDCardPrintable data={cardData} />
          </div>
        )}
      </section>
    </div>
  );
}