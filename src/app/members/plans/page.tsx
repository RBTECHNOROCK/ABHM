"use client";

import { useEffect, useState, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Check, ArrowRight, CreditCard, AlertCircle, ShieldCheck,
  ChevronLeft, Sparkles, Clock,
} from "lucide-react";
import { api } from "@/lib/api";
import { useMemberContext } from "../layout";

interface Plan {
  _id: string;
  name: string;
  slug: string;
  amount: number;
  currency: string;
  description?: string;
  benefits?: string[];
  validityDays: number | null;
  isActive: boolean;
}

interface OrderResponse {
  success: boolean;
  data: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    applicationId: string;
    applicationNo?: string;
    planName?: string;
    prefill?: { name?: string; email?: string; contact?: string };
  };
}

const C = {
  navy: "#15274B",
  navyDark: "#0b1d45",
  navyLight: "#243e70",
  orange: "#E87B27",
  orangeDark: "#cf681a",
  orangeSoft: "#fff0e2",
  bg: "#f4f6f9",
  white: "#ffffff",
  text: "#1e293b",
  muted: "#64748b",
  border: "#e5eaf1",
  success: "#15803d",
  successBg: "#dcfce7",
  warning: "#b45309",
  warningBg: "#fef3c7",
  danger: "#dc2626",
};

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

function PlansContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const next = searchParams.get("next");
  const planIdFromUrl = searchParams.get("planId");

  const { paymentInfo, isPaid, refreshPayment } = useMemberContext();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get<{ success: boolean; data: Plan[] }>("/membership-plans")
      .then((res) => {
        if (!active) return;
        if (res?.success && Array.isArray(res.data)) setPlans(res.data);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // Plan that's currently selected (from payment-status or user object)
  const currentPlanId =
    planIdFromUrl ||
    (paymentInfo as any)?.planId ||
    null;
  const currentPlanName = paymentInfo?.planName || null;

  // Which plan card should be highlighted
  const highlightedPlanId = useMemo(() => {
    if (currentPlanId && plans.some((p) => p._id === currentPlanId)) {
      return currentPlanId;
    }
    if (currentPlanName) {
      const match = plans.find(
        (p) => p.name === currentPlanName || p.slug === currentPlanName
      );
      if (match) return match._id;
    }
    return null;
  }, [currentPlanId, currentPlanName, plans]);

  async function handlePay(plan: Plan) {
    setError("");
    setBusyPlan(plan._id);

    try {
      const orderRes = await api.post<OrderResponse>("/payments/razorpay/order", {
        planId: plan._id,
        planSlug: plan.slug,
      });

      if (!orderRes?.success || !orderRes.data) {
        throw new Error("Unable to create order");
      }

      const { orderId, amount, currency, keyId, prefill } = orderRes.data;

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay script failed to load");

      const options: any = {
        key: keyId,
        amount,
        currency,
        name: "Akhil Bharatiya Hindu Mahasabha",
        description: `${plan.name} membership`,
        order_id: orderId,
        prefill: {
          name: prefill?.name || "",
          email: prefill?.email || "",
          contact: prefill?.contact || "",
        },
        theme: { color: "#E87B27" },
        handler: async (resp: any) => {
          try {
            await api.post("/payments/razorpay/verify", {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            await refreshPayment();
            const dest = next || "/members/dashboard";
            router.push(dest);
          } catch (err: any) {
            setError(err?.message || "Payment verification failed");
          } finally {
            setBusyPlan(null);
          }
        },
        modal: {
          ondismiss: () => setBusyPlan(null),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (resp: any) => {
        setError(resp?.error?.description || "Payment failed");
        setBusyPlan(null);
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "Unable to start payment");
      setBusyPlan(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Back link */}
      <Link
        href={next || "/members/dashboard"}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: C.navy,
          fontWeight: 600,
          fontSize: 13.5,
          textDecoration: "none",
          width: "fit-content",
        }}
      >
        <ChevronLeft size={16} /> वापस जाएँ
      </Link>

      {/* Payment-required banner */}
      {reason === "payment_required" && (
        <div
          style={{
            background: C.orangeSoft,
            border: `1.5px solid ${C.orange}`,
            borderRadius: 16,
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: C.orange,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AlertCircle size={24} color="#fff" />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: 15,
                color: C.navy,
                marginBottom: 3,
              }}
            >
              भुगतान आवश्यक है
            </div>
            <div style={{ fontSize: 13, color: C.muted }}>
              इस सुविधा का उपयोग करने के लिए कृपया अपनी सदस्यता योजना का भुगतान
              पूर्ण करें।
            </div>
          </div>
        </div>
      )}

      {/* Already paid */}
      {isPaid && (
        <div
          style={{
            background: C.successBg,
            border: "1px solid #86efac",
            borderRadius: 14,
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            color: C.success,
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          <ShieldCheck size={20} />
          आपका भुगतान पूर्ण हो चुका है —{" "}
          {currentPlanName || "सदस्यता"} सक्रिय है।
        </div>
      )}

      {/* Header */}
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 800,
            color: C.navy,
          }}
        >
          सदस्यता योजनाएँ
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13.5, color: C.muted }}>
          अपनी सुविधानुसार योजना चुनें और सुरक्षित Razorpay भुगतान करें
        </p>
      </div>

      {error && (
        <div
          style={{
            background: "#fee2e2",
            border: "1px solid #fecaca",
            borderRadius: 10,
            padding: "12px 16px",
            color: C.danger,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: C.muted }}>
          योजनाएँ लोड हो रही हैं…
        </div>
      ) : plans.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: C.muted }}>
          कोई योजना उपलब्ध नहीं
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 18,
          }}
        >
          {plans.map((plan) => {
            const isCurrent = plan._id === highlightedPlanId;
            const isBusy = busyPlan === plan._id;

            return (
              <div
                key={plan._id}
                style={{
                  background: "#fff",
                  border: isCurrent
                    ? `2px solid ${C.orange}`
                    : `1px solid ${C.border}`,
                  borderRadius: 16,
                  padding: "22px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  position: "relative",
                  boxShadow: isCurrent
                    ? "0 8px 24px rgba(232,123,39,0.15)"
                    : "0 2px 8px rgba(21,39,75,0.03)",
                }}
              >
                {isCurrent && (
                  <span
                    style={{
                      position: "absolute",
                      top: -10,
                      left: 20,
                      background: C.orange,
                      color: "#fff",
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: "3px 10px",
                      borderRadius: 999,
                      letterSpacing: 0.3,
                    }}
                  >
                    आपकी योजना
                  </span>
                )}

                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 17,
                      fontWeight: 800,
                      color: C.navy,
                    }}
                  >
                    {plan.name}
                  </h3>
                  {plan.description && (
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: 12.5,
                        color: C.muted,
                        lineHeight: 1.5,
                      }}
                    >
                      {plan.description}
                    </p>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 26,
                      fontWeight: 800,
                      color: C.navy,
                    }}
                  >
                    ₹{plan.amount.toLocaleString("en-IN")}
                  </span>
                  <span style={{ fontSize: 12, color: C.muted }}>
                    {plan.validityDays == null
                      ? "/ आजीवन"
                      : `/ ${plan.validityDays} दिन`}
                  </span>
                </div>

                {plan.benefits && plan.benefits.length > 0 && (
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {plan.benefits.slice(0, 5).map((b, i) => (
                      <li
                        key={i}
                        style={{
                          display: "flex",
                          gap: 8,
                          fontSize: 12.5,
                          color: C.text,
                          lineHeight: 1.5,
                        }}
                      >
                        <Check
                          size={14}
                          color={C.orange}
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  onClick={() => handlePay(plan)}
                  disabled={isBusy}
                  style={{
                    marginTop: "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                    padding: "11px 18px",
                    borderRadius: 10,
                    border: "none",
                    background: isCurrent
                      ? `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`
                      : C.navy,
                    color: "#fff",
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: isBusy ? "wait" : "pointer",
                    opacity: isBusy ? 0.6 : 1,
                    boxShadow: isCurrent
                      ? "0 6px 16px rgba(232,123,39,0.35)"
                      : "0 4px 10px rgba(21,39,75,0.15)",
                  }}
                >
                  <CreditCard size={15} />
                  {isBusy
                    ? "प्रोसेस हो रहा है..."
                    : isCurrent
                    ? "अभी भुगतान करें"
                    : "यह योजना चुनें"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PlansPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading…</div>}>
      <PlansContent />
    </Suspense>
  );
}