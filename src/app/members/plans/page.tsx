"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ArrowUpRight, ArrowRight, CreditCard } from "lucide-react";
import { api, ApiError } from "@/lib/api";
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

export default function MemberPlansPage() {
  const router = useRouter();
  const { paymentInfo, refreshPayment } = useMemberContext();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentPlanName, setCurrentPlanName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; data: Plan[] }>("/membership-plans"),
      api.get<{ success: boolean; data: { planName?: string } }>("/auth/me"),
    ])
      .then(([plansRes, meRes]) => {
        if (plansRes?.success && Array.isArray(plansRes.data)) {
          setPlans(plansRes.data.filter((p) => p.isActive));
        }
        if (meRes?.success && meRes.data?.planName) {
          setCurrentPlanName(meRes.data.planName);
        }
      })
      .catch((err) => setError(err?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

async function handleSelectPlan(plan: Plan) {
  setSelectingId(plan._id);
  setMessage(null);
  setError(null);
  try {
    const res = await api.post<{
      success: boolean;
      data: {
        applicationId: string;
        planName: string;
        amount: number;
        currency: string;
      };
    }>("/members/me/select-plan", { planId: plan._id });

    if (!res?.success || !res.data?.applicationId) {
      throw new Error("Failed to create application");
    }

    setCurrentPlanName(plan.name);
    await refreshPayment();
    
    // Pass the data via query params — no need for the payment page to fetch
    router.push(
      `/members/pay?applicationId=${res.data.applicationId}&planName=${encodeURIComponent(res.data.planName)}&amount=${res.data.amount}`
    );
  } catch (err) {
    setError(err instanceof ApiError ? err.message : "Plan selection failed");
    setSelectingId(null);
  }
}

  if (loading)
    return <p style={{ textAlign: "center", padding: 60 }}>Loading...</p>;

  return (
    <div>
      <h1 style={{ fontSize: 22, color: "#15274B", marginBottom: 8 }}>
        Membership Plans
      </h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>
        Current plan:{" "}
        <strong style={{ color: "#15274B" }}>
          {currentPlanName || "None"}
        </strong>
      </p>

      {message && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {message}
        </div>
      )}
      {error && (
        <div
          style={{
            background: "#fee2e2",
            color: "#b91c1c",
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
        }}
      >
        {plans.map((plan) => {
          const isCurrent = plan.name === currentPlanName;
          const isSelecting = selectingId === plan._id;
          const isPaidPlan = paymentInfo?.isPaid;

          return (
            <div
              key={plan._id}
              style={{
                background: "#fff",
                border: `2px solid ${isCurrent ? "#E87B27" : "#e5eaf1"}`,
                borderRadius: 14,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                position: "relative",
              }}
            >
              {isCurrent && (
                <span
                  style={{
                    position: "absolute",
                    top: -12,
                    left: 20,
                    padding: "4px 12px",
                    background: "#E87B27",
                    color: "#fff",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 0.4,
                  }}
                >
                  CURRENT PLAN
                </span>
              )}

              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 18,
                    color: "#15274B",
                    fontWeight: 800,
                  }}
                >
                  {plan.name}
                </h3>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#64748b" }}>
                  {plan.description}
                </p>
              </div>

              <div style={{ fontSize: 28, fontWeight: 800, color: "#15274B" }}>
                ₹{plan.amount}
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#94a3b8",
                    marginLeft: 6,
                  }}
                >
                  / {plan.validityDays ? `${plan.validityDays} days` : "lifetime"}
                </span>
              </div>

              {plan.benefits && plan.benefits.length > 0 && (
                <ul
                  style={{
                    margin: 0,
                    padding: 0,
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {plan.benefits.map((b, i) => (
                    <li
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        fontSize: 13,
                        color: "#334155",
                      }}
                    >
                      <Check
                        size={16}
                        color="#15803d"
                        style={{ flexShrink: 0, marginTop: 1 }}
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              <button
                onClick={() => handleSelectPlan(plan)}
                disabled={isCurrent || isSelecting}
                style={{
                  marginTop: "auto",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "10px 16px",
                  background: isCurrent ? "#f1f5f9" : "#E87B27",
                  color: isCurrent ? "#94a3b8" : "#fff",
                  border: 0,
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: isCurrent
                    ? "default"
                    : isSelecting
                    ? "wait"
                    : "pointer",
                  opacity: isSelecting ? 0.6 : 1,
                }}
              >
                {isCurrent ? (
                  "Current Plan"
                ) : isSelecting ? (
                  "Redirecting..."
                ) : (
                  <>
                    <CreditCard size={14} />
                    {isPaidPlan ? "Change Plan" : "Select & Pay"}
                  </>
                )}
                {!isCurrent && !isSelecting && <ArrowRight size={14} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}