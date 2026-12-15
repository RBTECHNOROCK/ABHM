"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import IdCard, { type IdCardMember } from "@/components/membership/IdCard";

export default function MyIdCardPage() {
  const [member, setMember] = useState<IdCardMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        // /auth/me returns the logged-in member (requires member login cookie)
        const res = await api.get<any>("/auth/me");
        const m = res?.data ?? res;
        setMember({
          memberNo: m.memberNo ?? m._id ?? "",
          name: m.name,
          email: m.email,
          phone: m.phone,
          state: m.state,
          district: m.district,
          planName: m.planName,
          validFrom: m.validFrom,
          validUntil: m.validUntil ?? null,
          roleLabel: m.roleLabel,
          level: m.level,
          photoUrl: m.photoUrl,
        });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p style={{ padding: 40 }}>Loading…</p>;
  if (error) return <p style={{ padding: 40, color: "#b91c1c" }}>{error}</p>;
  if (!member) return <p style={{ padding: 40 }}>No member profile found.</p>;

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1 style={{ color: "var(--navy)" }}>सदस्यता पहचान पत्र</h1>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>
        Download and print your ABHM membership ID card.
      </p>
      <IdCard member={member} />
    </div>
  );
}