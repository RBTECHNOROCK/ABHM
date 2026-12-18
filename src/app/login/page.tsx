"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { api, ApiError } from "@/lib/api";
// import { ABHMLogo } from "@/components/brand/ABHMLogo";

function UnifiedLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const creds = { email: email.trim(), password };

    // Step 1: Try admin login
    try {
      const adminRes = await api.post<{
        success: boolean;
        data: { role: string; name: string; email: string };
      }>("/auth/login", creds);

      if (
        adminRes?.success &&
        (adminRes.data.role === "ADMIN" || adminRes.data.role === "SUPER_ADMIN")
      ) {
        const next = searchParams.get("next");
        const dest =
          next?.startsWith("/admin/") && next !== "/admin/login"
            ? next
            : "/admin/dashboard";
        router.replace(dest);
        router.refresh();
        return;
      }
    } catch (adminErr) {
      if (!(adminErr instanceof ApiError) || adminErr.status !== 401) {
        setError(
          adminErr instanceof Error ? adminErr.message : "Unable to sign in."
        );
        setBusy(false);
        return;
      }
    }

    // Step 2: Try member login
    try {
      const memberRes = await api.post<{
        success: boolean;
        data: { role: string; name: string; email: string };
      }>("/auth/member-login", creds);

      if (memberRes?.success) {
        const next = searchParams.get("next");
        const dest =
          next?.startsWith("/members/") && next !== "/members/login"
            ? next
            : "/members/dashboard";
        router.replace(dest);
        router.refresh();
        return;
      }
    } catch (memberErr) {
      if (memberErr instanceof ApiError && memberErr.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else {
        setError(
          memberErr instanceof Error
            ? memberErr.message
            : "Unable to sign in."
        );
      }
      setBusy(false);
      return;
    }

    setError("Unable to sign in. Please check your credentials.");
    setBusy(false);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(1200px 600px at 10% 0%, #eef3fb 0%, transparent 55%), radial-gradient(900px 500px at 90% 100%, #fff1e4 0%, transparent 55%), #f4f6f9",
        padding: "32px 16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: 18,
            padding: "36px 34px 28px",
            boxShadow:
              "0 1px 2px rgba(15,23,42,0.04), 0 18px 48px rgba(15,23,42,0.10)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            {/* Official logo — replaces the old ShieldCheck icon block */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              {/* <ABHMLogo /> */}
              <img src="/images/logo/logo_trans.png" alt="ABHM Logo" style={{ width: 80, height: 80 }} />
            </div>
            <h1
              style={{
                margin: 0,
                color: "#15274b",
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: -0.3,
              }}
            >
              Sign In
            </h1>
            <p
              style={{
                margin: "6px 0 0",
                color: "#64748b",
                fontSize: 13,
              }}
            >
              Akhil Bharatiya Hindu Mahasabha
            </p>
          </div>

          <form
            onSubmit={submit}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div>
              <label
                htmlFor="email"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#334155",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail
                  size={16}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                    pointerEvents: "none",
                  }}
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  disabled={busy}
                  style={{
                    width: "100%",
                    height: 46,
                    padding: "0 12px 0 38px",
                    border: "1px solid #dbe2ec",
                    borderRadius: 10,
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#334155",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                    pointerEvents: "none",
                  }}
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={busy}
                  style={{
                    width: "100%",
                    height: 46,
                    padding: "0 44px 0 38px",
                    border: "1px solid #dbe2ec",
                    borderRadius: 10,
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                  style={{
                    position: "absolute",
                    right: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: 0,
                    cursor: "pointer",
                    color: "#94a3b8",
                    padding: 6,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  background: "#fee2e2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !email.trim() || !password}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                width: "100%",
                minHeight: 48,
                marginTop: 4,
                padding: "12px 18px",
                border: 0,
                borderRadius: 10,
                background: "linear-gradient(135deg, #e87b27, #cf681a)",
                color: "#fff",
                fontSize: 14,
                fontWeight: 700,
                cursor: busy ? "wait" : "pointer",
                opacity: busy || !email.trim() || !password ? 0.6 : 1,
                boxShadow: "0 8px 20px rgba(232,123,39,0.28)",
              }}
            >
              {busy ? "Signing in..." : "Sign In"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: 20,
              fontSize: 12,
              color: "#64748b",
            }}
          >
            Not a member yet?{" "}
            <Link
              href="/join-us"
              style={{ color: "#E87B27", fontWeight: 700 }}
            >
              Apply for membership
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function UnifiedLoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading…</div>}>
      <UnifiedLoginForm />
    </Suspense>
  );
}