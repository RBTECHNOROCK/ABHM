"use client";

import { usePathname } from "next/navigation";

export default function HideOnAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const hidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/members") ||
    pathname === "/login";

  if (hidden) return null;

  return <>{children}</>;
}