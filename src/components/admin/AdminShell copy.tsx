"use client";

import { useState } from "react";
import AdminSidebar from "./adminSidebar";
import AdminTopbar from "./AdminTopbar";
import type { SessionUser } from "@/lib/auth-server";

export default function AdminShell({
  user, children,
}: { user: SessionUser; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar user={user} mobileOpen={mobileOpen}
                    onCloseMobile={() => setMobileOpen(false)} />
      <div className="admin-shell-main" style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
      }}>
        <AdminTopbar user={user} onOpenMobile={() => setMobileOpen(true)} />
        <main style={{ flex: 1, padding: 24 }}>{children}</main>
      </div>
      <style jsx global>{`
        @media (min-width: 1024px) {
          .admin-shell-main { margin-left: 260px !important; }
          .admin-topbar-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}