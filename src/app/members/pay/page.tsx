"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditCard, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useMemberContext } from "../layout";

interface OrderResponse {
  success: boolean;
  data: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    prefill?: { name?: string; email?: string; contact?: string };
  };
}

interface ApplicationInfo {
  _id: string;
  applicationNo: string;
  planSnapshot: {
    name: string;
    amount: number;
    currency: string;
  };
  paymentStatus: string;
  status: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

function PaymentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshPayment } = useMemberContext();
  const applicationId = searchParams.get("applicationId");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [application, setApplication] = useState<ApplicationInfo | null>(null);
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.Razorpay) return; // already loaded

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Don't remove — keep loaded for future
    };
  }, []);

  // Load application details
  useEffect(() => {
    if (!applicationId) {
      setError("No application selected. Please choose a plan.");
      setLoading(false);
      return;
    }

    api
      .get<{ success: boolean; data: ApplicationInfo }>(
        `/members/me/applications/${applicationId}`
      )
      .then((res) => {
        if (res?.success && res.data) {
          setApplication(res.data);
        }
      })
      .catch((err) => {
        setError(err?.message || "Failed to load application");
      })
      .finally(() => setLoading(false));
  }, [applicationId]);

  async function handlePay() {
    if (!application || !applicationId) return;
    setPaying(true);
    setError(null);

    try {
      // Step 1: Create Razorpay order
      const orderRes = await api.post<OrderResponse>(
        "/payments/razorpay/order",
        { applicationId }
      );

      if (!orderRes?.success || !orderRes.data?.orderId) {
        throw new Error("Failed to create payment order");
      }

      const { orderId, amount, currency, keyId, prefill } = orderRes.data;

      // Step 2: Open Razorpay checkout
      if (!window.Razorpay) {
        throw new Error("Razorpay checkout not loaded. Please refresh.");
      }

      const options = {
        key: keyId,
        amount,
        currency,
        name: "Akhil Bharatiya Hindu Mahasabha",
        description: `${application.planSnapshot.name} membership`,
        order_id: orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // Step 3: Verify payment
            await api.post("/payments/razorpay/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setSuccess(true);
            await refreshPayment();
            setTimeout(() => {
              router.replace("/members/dashboard");
            }, 2000);
          } catch (err) {
            setError(
              err instanceof ApiError ? err.message : "Payment verification failed"
            );
            setPaying(false);
          }
        },
        prefill: {
          name: prefill?.name || "",
          email: prefill?.email || "",
          contact: prefill?.contact || "",
        },
        theme: {
          color: "#E87B27",
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Payment failed");
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <p style={{ textAlign: "center", padding: 60, color: "#64748b" }}>
        Loading payment details...
      </p>
    );
  }

  if (success) {
    return (
      <div style={{ maxWidth: 500, margin: "40px auto", textAlign: "center" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 48,
            border: "1px solid #e5eaf1",
          }}
        >
          <CheckCircle
            size={64}
            color="#15803d"
            style={{ marginBottom: 16 }}
          />
          <h2 style={{ margin: "0 0 8px", color: "#15274B" }}>
            Payment Successful!
          </h2>
          <p style={{ color: "#64748b", margin: 0 }}>
            Your membership is being activated. Redirecting to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: 500, margin: "40px auto" }}>
        <div
          style={{
            background: "#fee2e2",
            border: "1px solid #fecaca",
            borderRadius: 14,
            padding: 32,
            textAlign: "center",
          }}
        >
          <AlertCircle size={48} color="#dc2626" style={{ marginBottom: 16 }} />
          <h2 style={{ margin: "0 0 8px", color: "#b91c1c", fontSize: 18 }}>
            Payment Error
          </h2>
          <p style={{ color: "#7f1d1d", margin: "0 0 20px", fontSize: 14 }}>
            {error}
          </p>
          <Link
            href="/members/plans"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 18px",
              background: "#E87B27",
              color: "#fff",
              borderRadius: 8,
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            <ArrowLeft size={14} />
            Back to Plans
          </Link>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <p style={{ textAlign: "center", padding: 60, color: "#64748b" }}>
        Application not found.
      </p>
    );
  }

  const plan = application.planSnapshot;

  return (
    <div style={{ maxWidth: 540, margin: "20px auto" }}>
      <Link
        href="/members/plans"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "#E87B27",
          fontSize: 13,
          fontWeight: 600,
          textDecoration: "none",
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={14} />
        Back to Plans
      </Link>

      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          border: "1px solid #e5eaf1",
          padding: 32,
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#fff7ed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <CreditCard size={28} color="#E87B27" />
          </div>
          <h1 style={{ margin: 0, color: "#15274B", fontSize: 22 }}>
            Complete Payment
          </h1>
          <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 14 }}>
            Secure payment via Razorpay
          </p>
        </div>

        {/* Plan details */}
        <div
          style={{
            background: "#f8fafc",
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 12,
              fontSize: 14,
            }}
          >
            <span style={{ color: "#64748b" }}>Plan</span>
            <span style={{ fontWeight: 700, color: "#15274B" }}>
              {plan.name}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 12,
              fontSize: 14,
            }}
          >
            <span style={{ color: "#64748b" }}>Application No</span>
            <span style={{ fontWeight: 600, color: "#15274B" }}>
              {application.applicationNo}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingTop: 12,
              borderTop: "1px solid #e2e8f0",
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            <span style={{ color: "#15274B" }}>Total</span>
            <span style={{ color: "#E87B27" }}>
              ₹{plan.amount.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <button
          onClick={handlePay}
          disabled={paying}
          style={{
            width: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "14px 20px",
            background: "#E87B27",
            color: "#fff",
            border: 0,
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 700,
            cursor: paying ? "wait" : "pointer",
            opacity: paying ? 0.7 : 1,
          }}
        >
          <CreditCard size={18} />
          {paying ? "Opening Razorpay..." : `Pay ₹${plan.amount.toLocaleString("en-IN")} Now`}
        </button>

        <p
          style={{
            textAlign: "center",
            margin: "16px 0 0",
            fontSize: 12,
            color: "#94a3b8",
          }}
        >
          Your payment is processed securely by Razorpay
        </p>
      </div>
    </div>
  );
}

export default function MemberPaymentPage() {
  return (
    <Suspense
      fallback={
        <p style={{ textAlign: "center", padding: 60 }}>Loading...</p>
      }
    >
      <PaymentForm />
    </Suspense>
  );
}