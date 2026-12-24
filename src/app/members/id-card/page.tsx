
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import IdCard, {
  type IdCardMember,
} from "@/components/membership/IdCard";

interface IdCardApiResponse {
  success?: boolean;
  data?: {
    id?: string;
    idCardNo?: string;
    memberNo?: string;
    name?: string;
    email?: string;
    phone?: string;
    state?: string | null;
    district?: string | null;
    planName?: string | null;
    validFrom?: string | null;
    validUntil?: string | null;
    roleLabel?: string;
    roleLabelHi?: string;
    designation?: string;
    level?: string;
    photoUrl?: string | null;
  };
  message?: string;
  code?: string;
}

const LOCKED_MESSAGES: Record<
  string,
  { text: string; href?: string; cta?: string }
> = {
  PENDING_APPROVAL: {
    text: "आपका पहचान पत्र सदस्यता स्वीकृत होने के बाद उपलब्ध होगा।",
  },
  PAYMENT_PENDING: {
    text: "आपका पहचान पत्र भुगतान की पुष्टि के बाद उपलब्ध होगा।",
    href: "/members/plans?reason=payment_required&next=/members/id-card",
    cta: "भुगतान करें",
  },
  PAYMENT_REQUIRED: {
    text: "आपका पहचान पत्र भुगतान की पुष्टि के बाद उपलब्ध होगा।",
    href: "/members/plans?reason=payment_required&next=/members/id-card",
    cta: "भुगतान करें",
  },
};

function getErrorCode(err: unknown): string | null {
  if (!(err instanceof ApiError)) return null;

  const data = err.data as
    | { code?: string; data?: { code?: string } }
    | undefined;

  return data?.code || data?.data?.code || null;
}

export default function MyIdCardPage() {
  const [member, setMember] = useState<IdCardMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lockCode, setLockCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadIdCard() {
      try {
        setLoading(true);
        setError("");
        setLockCode(null);

        const res = await api.get<IdCardApiResponse>(
          "/members/me/id-card"
        );

        if (!active) return;

        // Supports both standard API response shapes.
        const m = res?.data ?? (res as any);

        console.log("ID CARD API RESPONSE:", res);
        console.log("ID CARD MEMBER DATA:", m);

        if (!m || !m.name) {
          throw new Error(
            "Member information is missing from the ID card API response."
          );
        }

        const cardMember: IdCardMember = {
          memberNo: String(m.idCardNo || m.memberNo || ""),
          name: String(m.name || ""),
          email: m.email || undefined,
          phone: m.phone || undefined,
          state: m.state || undefined,
          district: m.district || undefined,
          planName: m.planName || undefined,
          validFrom: m.validFrom || undefined,
          validUntil: m.validUntil || null,
          roleLabel:
            m.roleLabelHi ||
            m.roleLabel ||
            m.designation ||
            undefined,
          level: m.level || undefined,
          photoUrl: m.photoUrl || undefined,
        };

        setMember(cardMember);
      } catch (err) {
        if (!active) return;

        console.error("ID CARD LOADING ERROR:", err);

        const code = getErrorCode(err);

        if (code && LOCKED_MESSAGES[code]) {
          setLockCode(code);
        } else {
          setError(
            err instanceof ApiError
              ? err.message
              : err instanceof Error
                ? err.message
                : "Unable to load your ID card. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadIdCard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div style={styles.center}>
        <p>Loading your membership ID card...</p>
      </div>
    );
  }

  if (lockCode) {
    const lock = LOCKED_MESSAGES[lockCode];

    return (
      <div style={styles.center}>
        <div style={styles.messageCard}>
          <h1 style={styles.heading}>सदस्यता पहचान पत्र</h1>

          <p style={styles.message}>{lock.text}</p>

          {lock.href && (
            <Link href={lock.href} style={styles.button}>
              {lock.cta}
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.center}>
        <div style={styles.messageCard}>
          <h2 style={{ color: "#b91c1c" }}>
            ID Card Could Not Be Loaded
          </h2>

          <p style={styles.message}>{error}</p>

          <button
            type="button"
            style={styles.button}
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div style={styles.center}>
        <p>No member profile found.</p>
      </div>
    );
  }

  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>सदस्यता पहचान पत्र</h1>

      <p style={styles.subtitle}>
        Download and print your ABHM membership ID card.
      </p>

      {!member.memberNo && (
        <p style={styles.warning}>
          Your membership number has not been assigned yet.
        </p>
      )}

      <IdCard member={member} />
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: 900,
    margin: "40px auto",
    padding: "0 20px 40px",
  },
  center: {
    maxWidth: 560,
    margin: "40px auto",
    padding: "20px",
    textAlign: "center",
  },
  messageCard: {
    padding: 28,
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    background: "#ffffff",
  },
  heading: {
    color: "var(--navy, #15274B)",
    fontSize: 26,
    fontWeight: 800,
    marginBottom: 10,
  },
  subtitle: {
    color: "var(--muted, #64748b)",
    marginBottom: 24,
  },
  message: {
    color: "#475569",
    margin: "16px 0 24px",
    lineHeight: 1.7,
  },
  button: {
    display: "inline-block",
    background: "#E87B27",
    color: "#ffffff",
    padding: "11px 24px",
    borderRadius: 9,
    fontWeight: 700,
    textDecoration: "none",
    border: "none",
    cursor: "pointer",
  },
  warning: {
    padding: 12,
    background: "#fff7ed",
    color: "#9a3412",
    borderRadius: 8,
    marginBottom: 16,
  },
};
