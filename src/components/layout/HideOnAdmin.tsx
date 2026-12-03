"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return isAdmin ? null : <>{children}</>;
}