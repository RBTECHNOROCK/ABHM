"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import IdCard, { type IdCardMember } from "@/components/membership/IdCard";

// The backend only returns the card once the member is APPROVED and the
// membership payment is PAID; otherwise it answers 403 with a code.
const LOCKED_MESSAGES: Record<string, { text: string; href?: string; cta?: string }> = {
  PENDING_APPROVAL: {
    text: "आपका पहचान पत्र सदस्यता स्वीकृत होने के बाद उपलब्ध होगा।",
  },
  PAYMENT_PENDING: {
    text: "आपका पहचान पत्र भुगतान की पुष्टि के बाद उपलब्ध होगा।",
    href: "/members/plans?reason=payment_required&next=/members/id-card",
    cta: "भुगतान करें",
  },
};

export default function MyIdCardPage() {
  const [member, setMember] = useState<IdCardMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lockCode, setLockCode] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ success: boolean; data: any }>("/members/me/id-card");
        const m = res?.data ?? {};
        setMember({
          memberNo: m.memberNo ?? "",
          name: m.name,
          email: m.email,
          phone: m.phone,
          state: m.state ?? undefined,
          district: m.district ?? undefined,
          planName: m.planName ?? undefined,
          validFrom: m.validFrom ?? undefined,
          validUntil: m.validUntil ?? null,
          roleLabel: m.roleLabelHi || m.roleLabel || m.designation || undefined,
          level: m.level ?? undefined,
          photoUrl: m.photoUrl ?? undefined,
        });
      } catch (err) {
        const code = (err as ApiError)?.data && ((err as ApiError).data as any)?.code;
        if (code && LOCKED_MESSAGES[code]) setLockCode(code);
        else setError(err instanceof ApiError ? err.message : "Unable to load your ID card.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p style={{ padding: 40 }}>Loading…</p>;

  if (lockCode) {
    const lock = LOCKED_MESSAGES[lockCode];
    return (
      <div style={{ maxWidth: 560, margin: "40px auto", padding: "0 20px", textAlign: "center" }}>
        <h1 style={{ color: "var(--navy)" }}>सदस्यता पहचान पत्र</h1>
        <p style={{ color: "#475569", margin: "16px 0 24px" }}>{lock.text}</p>
        {lock.href && (
          <Link
            href={lock.href}
            style={{
              background: "#E87B27", color: "#fff", padding: "10px 22px",
              borderRadius: 10, fontWeight: 700, textDecoration: "none",
            }}
          >
            {lock.cta}
          </Link>
        )}
      </div>
    );
  }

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
