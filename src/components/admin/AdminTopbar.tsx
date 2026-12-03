"use client";
import { Bell, ChevronDown } from "lucide-react";
import type { SessionUser } from "@/lib/auth-server";

export default function AdminTopbar({ user, onOpenMobile }: { user: SessionUser, onOpenMobile: () => void }) {
  return (
    <header style={{
      height: 72, background: "transparent", 
      display: "flex", alignItems: "center", justifyContent: "flex-end",
      padding: "0 40px", gap: 24, position: "sticky", top: 0, zIndex: 30
    }}>
      <button onClick={onOpenMobile} className="mobile-menu-btn" style={{ marginRight: "auto", background: "none", border: 0, cursor: "pointer", color: "var(--admin-text-main)" }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
      </button>

      <button style={{ position: "relative", background: "#fff", border: "1px solid var(--admin-border)", cursor: "pointer", color: "var(--admin-text-muted)", borderRadius: "50%", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
        <Bell size={18} />
        <span style={{ position: "absolute", top: -2, right: -2, background: "var(--brand-crimson)", color: "#fff", fontSize: 10, fontWeight: 700, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--admin-bg)" }}>3</span>
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingLeft: 24, borderLeft: "1px solid var(--admin-border)" }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--admin-sidebar-bg)", color: "var(--admin-sidebar-active-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>
          {user.name?.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--admin-text-main)" }}>{user.name}</div>
          <div style={{ fontSize: 12, color: "var(--admin-text-muted)" }}>{user.email}</div>
        </div>
        <ChevronDown size={16} color="var(--admin-text-muted)" />
      </div>

      <style jsx global>{`
        @media (min-width: 1025px) { .mobile-menu-btn { display: none !important; } }
      `}</style>
    </header>
  );
}