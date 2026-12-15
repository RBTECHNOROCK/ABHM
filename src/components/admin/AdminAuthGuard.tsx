"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default function AdminAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    const initialPath = pathname;

    async function verifyAdmin() {
      try {
        const user = await getCurrentUser();
        if (!active) return;

        if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
          router.replace(
            `/admin/login?next=${encodeURIComponent(initialPath)}`
          );
          return;
        }

        setAuthorized(true);
      } catch {
        if (!active) return;
        router.replace(
          `/admin/login?next=${encodeURIComponent(initialPath)}`
        );
      }
    }

    verifyAdmin();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);   // ← removed pathname; guard runs once on mount

  if (!authorized) {
    return (
      <div className="adminPanel">
        <div
          className="admin-loading-state"
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div className="admin-spinner" />
          <p>Verifying administrator access…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}