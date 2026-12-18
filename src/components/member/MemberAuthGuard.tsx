"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default function MemberAuthGuard({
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

    async function verifyMember() {
      try {
        const user = await getCurrentUser();
        if (!active) return;

        if (user.role !== "MEMBER") {
          router.replace(`/login?next=${encodeURIComponent(initialPath)}`);
          return;
        }

        setAuthorized(true);
      } catch {
        if (!active) return;
        router.replace(`/login?next=${encodeURIComponent(initialPath)}`);
      }
    }

    verifyMember();
    return () => { active = false; };
  }, [router]);

  if (!authorized) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", color: "#64748b" }}>
        Verifying member access…
      </div>
    );
  }

  return <>{children}</>;
}