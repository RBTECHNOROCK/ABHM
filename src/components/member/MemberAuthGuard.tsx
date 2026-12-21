"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { api } from "@/lib/api";

// Routes under /members/* that require PAYMENT too (locked until isPaid)
const PAID_ONLY_PREFIXES = [
  "/members/id-card",
  "/members/appointments",
];

// Routes that require ONLY login
const LOGIN_ONLY_PREFIXES = [
  "/members/dashboard",
  "/members/profile",
  "/members/plans",
  "/members/notices",
];

// Anything else under /members/* is public (e.g. /members, /members/[id])
function isPublicRoute(pathname: string): boolean {
  if (pathname === "/members") return true;
  if (pathname === "/members/login") return true;
  const isProtected =
    LOGIN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/")) ||
    PAID_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
  return !isProtected && pathname.startsWith("/members/");
}

export default function MemberAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;

    // Public route → render immediately
    if (isPublicRoute(pathname)) {
      setAuthorized(true);
      setChecked(true);
      return () => {
        active = false;
      };
    }

    async function verify() {
      try {
        const user = await getCurrentUser();
        if (!active) return;

        if (!user) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }

        const isMember = user.role === "MEMBER";
        const isAdmin =
          user.role === "ADMIN" || user.role === "SUPER_ADMIN";

        if (!isMember && !isAdmin) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }

        // Payment gate — only for premium routes
        const needsPayment = PAID_ONLY_PREFIXES.some(
          (p) => pathname === p || pathname.startsWith(p + "/")
        );

        if (needsPayment) {
          try {
            const payRes = await api.get<{
              success: boolean;
              data: { isPaid: boolean; paymentStatus: string; planId?: string | null };
            }>("/members/me/payment-status");

            const isPaid = Boolean(payRes?.success && payRes.data?.isPaid);

            if (!isPaid) {
              if (!active) return;
              const planId = payRes?.data?.planId;
              const qs = new URLSearchParams({
                reason: "payment_required",
                next: pathname,
              });
              if (planId) qs.set("planId", planId);
              router.replace(`/members/plans?${qs.toString()}`);
              return;
            }
          } catch {
            if (!active) return;
            router.replace(
              `/members/plans?reason=payment_required&next=${encodeURIComponent(pathname)}`
            );
            return;
          }
        }

        setAuthorized(true);
        setChecked(true);
      } catch {
        if (!active) return;
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  if (!checked || !authorized) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          background: "#f4f6f9",
          fontFamily: "'Inter','Noto Sans Devanagari',Arial,sans-serif",
          color: "#64748b",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            border: "4px solid #e5eaf1",
            borderTopColor: "#E87B27",
            borderRadius: "50%",
            animation: "abhm-guard-spin 0.8s linear infinite",
            marginBottom: 14,
          }}
        />
        <div style={{ fontSize: 13, fontWeight: 600, color: "#15274B" }}>
          सत्यापित किया जा रहा है…
        </div>
        <style jsx>{`
          @keyframes abhm-guard-spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  }

  return <>{children}</>;
}