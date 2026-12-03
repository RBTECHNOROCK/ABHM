"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./login.module.css";

interface LoginResponse {
  success: boolean;
  data?: {
    id: string;
    name: string;
    email: string;
    role: string;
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

  // const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setError(null);
  setSubmitting(true);

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const json: LoginResponse = await res.json();

    if (!res.ok || !json.success) {
      setError(json.error ?? "Invalid email or password");
      setSubmitting(false);
      return;
    }

    router.push("/admin/dashboard");
    router.refresh();
  } catch {
    setError("Network error. Please try again.");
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
            <p
              role="alert"
              style={{
                background: "#fee2e2",
                color: "#b91c1c",
                padding: "10px 12px",
                borderRadius: 6,
                fontSize: 14,
                margin: "4px 0 0",
              }}
            >
              {error}
            </p>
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