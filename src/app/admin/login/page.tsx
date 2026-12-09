"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./login.module.css";

// ✅ Match Express response shape:
// { success, message, data: { token, user: { id, name, email, role, scope } } }
interface LoginResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      scope?: {
        level: string;
        state: string | null;
        district: string | null;
        block: string | null;
      };
    };
  };
  error?: string;
}

export default function AdminLoginPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Check existing session via Express /api/v1/auth/me
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/v1/auth/me", { credentials: "include" });
        if (!res.ok) return;
        const json = await res.json();
        // Express returns { success, data: { user } } or { success, data: user }
        const user = json?.data?.user ?? json?.data;
        if (json.success && user) {
          router.replace("/admin/dashboard");
        }
      } catch {
        // Ignore — user is not logged in
      }
    }
    checkSession();
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      // ✅ Express endpoint uses /api/v1/
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      let json: LoginResponse;
      try {
        json = await res.json();
      } catch {
        setError("Server returned an invalid response. Please try again.");
        setSubmitting(false);
        return;
      }

      if (!res.ok || !json.success) {
        // Express returns `message` on failure (e.g., "Invalid credentials")
        setError(json.error ?? json.message ?? "Invalid email or password");
        setSubmitting(false);
        return;
      }

      // ✅ Success — Express returns { data: { token, user } }
      // The cookie is set by Express (token=...; HttpOnly; SameSite=Lax)
      // (Optional) If you want to store the token in localStorage too:
      // localStorage.setItem("auth_token", json.data.token);

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.card}>
        <Image
          src="/images/logo/logo_trans.png"
          alt="Akhil Bharatiya Hindu Mahasabha logo"
          width={110}
          height={110}
          className={styles.logo}
          priority
        />

        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="email">{t("ईमेल", "Email")}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />

          <label htmlFor="password">{t("पासवर्ड", "Password")}</label>
          <div className={styles.passwordRow}>
            <input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
            <button
              type="button"
              className={styles.eye}
              onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                display: "flex",
                gap: 8,
                alignItems: "flex-start",
                background: "#fee2e2",
                color: "#b91c1c",
                padding: "10px 12px",
                borderRadius: 6,
                fontSize: 14,
                margin: "4px 0 0",
              }}
            >
              <AlertCircle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div className={styles.options}>
            <label>
              <input type="checkbox" name="remember" />{" "}
              {t("मुझे याद रखें", "Remember me")}
            </label>
            <Link href="/admin/forgot-password">
              {t("पासवर्ड भूल गए?", "Forgot password?")}
            </Link>
          </div>

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="animate-spin" size={16} />{" "}
                {t("लॉगिन हो रहा है…", "Logging in…")}
              </>
            ) : (
              t("लॉगिन", "Login")
            )}
          </button>
        </form>

        <Link href="/" className={styles.back}>
          ← {t("होम पर वापस जाएँ", "Back to Home")}
        </Link>
      </div>
    </main>
  );
}