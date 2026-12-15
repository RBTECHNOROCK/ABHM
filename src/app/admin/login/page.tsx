"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAdmin, isAdmin } from "@/lib/auth";
import { api } from "@/lib/api";
import styles from "./login.module.css";


function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const user = await loginAdmin(email.trim(), password);

      if (!isAdmin(user)) {
        await api.post("/auth/logout");
        throw new Error("You do not have administrator access.");
      }

      const requestedPath = searchParams.get("next");
      const destination =
        requestedPath?.startsWith("/admin/") &&
        requestedPath !== "/admin/login"
          ? requestedPath
          : "/admin/dashboard";

      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <div className={styles.loginContainer}>
        <div className={styles.loginCard}>
          <div className={styles.brandSection}>
            <div className={styles.logoBox}>
              {logoFailed ? (
                <span className={styles.logoFallback}>AB</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/images/logo/logo_trans.png"
                  alt="Akhil Bharatiya Hindu Mahasabha"
                  className={styles.logoImage}
                  onError={() => setLogoFailed(true)}
                />
              )}
            </div>

            <h1 className={styles.brandTitle}>Admin Login</h1>
            <p className={styles.brandDescription}>
              Akhil Bharatiya Hindu Mahasabha
            </p>
          </div>

          <form onSubmit={submit} className={styles.loginForm}>
            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.formLabel}>
                Email Address
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  className={styles.formInput}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password" className={styles.formLabel}>
                Password
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={styles.formInput}
                />
              </div>
            </div>

            {error && (
              <div className={styles.errorMessage} role="alert">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className={styles.loginButton}>
              {busy && <span className={styles.spinner} />}
              {busy ? "Signing in..." : "Sign in to Admin"}
            </button>
          </form>

          <div className={styles.loginFooter}>
            <p className={styles.footerText}>
              © {new Date().getFullYear()} Akhil Bharatiya Hindu Mahasabha.
              All rights reserved.
            </p>
            <div className={styles.securityText}>
              <span className={styles.securityDot} />
              Authorized administrators only
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingScreen}>Loading admin login...</div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}