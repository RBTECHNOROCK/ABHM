"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, UserPlus, HandCoins, FileText,
  Image as ImageIcon, Megaphone, Settings, LogOut,
  ShieldCheck, MessageSquare, Map, CreditCard, 
  FileBadge, ScrollText, ArrowLeft, Building2
} from "lucide-react";
import type { SessionUser } from "@/lib/auth-server";

const NAV_SECTIONS = [
  {
    title: "OVERVIEW",
    items: [
      { href: "/admin/dashboard", label: "Dashboard Overview", icon: LayoutDashboard },
      { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
    ]
  },
  {
    title: "MEMBERSHIP & PEOPLE",
    items: [
      { href: "/admin/applications", label: "Applications", icon: UserPlus },
      { href: "/admin/members", label: "Member Directory", icon: Users },
      { href: "/admin/documents", label: "ID Cards & Letters", icon: FileBadge },
    ]
  },
  {
    title: "ORGANIZATION",
    items: [
      { href: "/admin/organization", label: "Hierarchy (State/Dist)", icon: Building2 },
      { href: "/admin/admins", label: "Role Administrators", icon: ShieldCheck },
    ]
  },
  {
    title: "CONTENT & OPERATIONS",
    items: [
      { href: "/admin/notices", label: "Notices & Circulars", icon: FileText },
      { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
      { href: "/admin/movements", label: "Movements", icon: Megaphone },
    ]
  },
  {
    title: "FINANCE & COMMS",
    items: [
      { href: "/admin/donations", label: "Donations", icon: HandCoins },
      { href: "/admin/contact", label: "Contact Enquiries", icon: MessageSquare },
      { href: "/admin/settings", label: "System Settings", icon: Settings },
    ]
  }
];

export default function AdminSidebar({ user, mobileOpen, onCloseMobile }: {
  user: SessionUser; mobileOpen: boolean; onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <>
      {mobileOpen && (
        <div onClick={onCloseMobile} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 40 }} />
      )}

      <aside style={{
        position: "fixed", top: 0, left: 0, bottom: 0, width: 260, zIndex: 50,
        background: "var(--admin-sidebar-bg)",
        display: "flex", flexDirection: "column",
        transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s ease",
      }} className="admin-sidebar">
        
        {/* Brand Header */}
        <div style={{ padding: "24px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ background: "#fff", padding: 4, borderRadius: "50%", display: "flex" }}>
            <Image src="/images/logo/logo_trans.png" alt="ABHM Logo" width={36} height={36} style={{ borderRadius: "50%" }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: "#fff", letterSpacing: 0.5 }}>ABHM</div>
            <div style={{ fontSize: 11, color: "var(--admin-sidebar-active-bg)", fontWeight: 600 }}>Super Admin</div>
          </div>
        </div>

        {/* Structured Nav */}
        <nav style={{ flex: 1, padding: "20px 16px", overflowY: "auto" }}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#8c6666", letterSpacing: 1, marginBottom: 8, paddingLeft: 8 }}>
                {section.title}
              </div>
              {section.items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link key={href} href={href} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 12px", borderRadius: 8, marginBottom: 4,
                    background: active ? "var(--admin-sidebar-active-bg)" : "transparent",
                    color: active ? "var(--admin-sidebar-active-text)" : "var(--admin-sidebar-text)",
                    textDecoration: "none", fontSize: 13, 
                    fontWeight: active ? 700 : 500,
                    transition: "all 0.2s",
                  }}>
                    <Icon size={18} strokeWidth={active ? 2.5 : 2} color={active ? "var(--admin-sidebar-active-text)" : "var(--admin-sidebar-text)"} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: "20px 16px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <button onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            background: "transparent", border: 0, color: "var(--admin-sidebar-text)",
            cursor: "pointer", padding: "10px 12px", fontSize: 13, fontWeight: 500,
            borderRadius: 8, transition: "background 0.2s",
          }}>
            <ArrowLeft size={18} /> Back to Website
          </button>
        </div>
      </aside>
      
      <style jsx global>{`
        @media (min-width: 1025px) { .admin-sidebar { transform: translateX(0) !important; } }
      `}</style>
    </>
  );
}