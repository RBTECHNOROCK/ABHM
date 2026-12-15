
"use client";

import { usePathname } from "next/navigation";
import AdminShell from "./AdminShell";
import AdminAuthGuard from "./AdminAuthGuard";

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <AdminAuthGuard>
      <AdminShell>{children}</AdminShell>
    </AdminAuthGuard>
  );
}
