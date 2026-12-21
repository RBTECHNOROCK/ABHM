"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  CalendarDays,
  Network,
  Bell,
  Flag,
  Megaphone,
  Images,
  HandCoins,
  CreditCard,
  IdCard,
  UserCog,
  X,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
// import { ABHMLogo } from "@/components/brand/ABHMLogo";
import { api } from "@/lib/api";

interface NavLink {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  disabled?: boolean;
}
interface NavGroup {
  title: string;
  links: NavLink[];
}

const groups: NavGroup[] = [
  {
    title: "OVERVIEW",
    links: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "MEMBERSHIP",
    links: [
      { label: "Applications", href: "/admin/applications", icon: ClipboardList },
      { label: "Members", href: "/admin/members", icon: Users },
      { label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
      { label: "ID Cards", href: "/admin/id-cards", icon: IdCard },
    ],
  },
  {
    title: "ORGANIZATION",
    links: [{ label: "Organization", href: "/admin/organization", icon: Network }],
  },
  {
    title: "CONTENT",
    links: [
      { label: "Notices", href: "/admin/notices", icon: Bell },
      { label: "Movements", href: "/admin/movements", icon: Flag },
      { label: "Blogs", href: "/admin/blogs", icon: Megaphone },
      { label: "Gallery", href: "/admin/gallery", icon: Images },
    ],
  },
  {
    title: "FINANCE & SYSTEM",
    links: [
      { label: "Membership Plans", href: "/admin/membership-plans", icon: CreditCard },
      { label: "Donations", href: "/admin/donations", icon: HandCoins },
      { label: "Users", href: "/admin/users", icon: UserCog, disabled: true },
    ],
  },
];

interface AdminUser {
  name?: string;
  email?: string;
  role?: string;
  photoUrl?: string;
}

export default function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<{ success: boolean; data: AdminUser }>("/auth/me")
      .then((res) => {
        if (active && res?.success && res.data) setAdmin(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const initial = (admin?.name || "A").trim().charAt(0).toUpperCase();
  const roleLabel =
    admin?.role === "SUPER_ADMIN"
      ? "Super Admin"
      : admin?.role === "ADMIN"
      ? "Admin"
      : "Administrator";

  return (
    <aside className={`admin-sidebar ${open ? "open" : ""}`}>
      {/* ===== Brand ===== */}
      <div className="admin-sidebar-brand">
        <Link
          href="/admin/dashboard"
          className="admin-brand-link"
          onClick={onClose}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "#fff",
              border: "1px solid #e5eaf1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 4,
              flexShrink: 0,
            }}
          >
            {/* <ABHMLogo /> */}
           <img src="/images/logo/logo_trans.png" alt="ABHM Logo" style={{ width: 28, height: 28 }} />
          </div>
          <span className="admin-brand-text">
            <span className="admin-brand-title" style={{ fontSize: 14.5 }}>
              सदस्य प्रशासन
            </span>
            <span className="admin-brand-subtitle">ABHM Admin Portal</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="admin-sidebar-close"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      {/* ===== Admin Identity Card ===== */}
      {/* {admin && (
        <div
          style={{
            margin: "4px 12px 12px",
            padding: "12px 12px",
            borderRadius: 14,
            background: "linear-gradient(135deg, #0b1d45, #15274B)",
            color: "#fff",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -30,
              right: -30,
              width: 90,
              height: 90,
              borderRadius: "50%",
              background: "rgba(232,123,39,0.16)",
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #E87B27, #cf681a)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                fontWeight: 800,
                flexShrink: 0,
                border: "2px solid rgba(255,255,255,0.4)",
                overflow: "hidden",
              }}
            >
              {admin.photoUrl ? (
                <img
                  src={admin.photoUrl}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initial
              )}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {admin.name || "Admin"}
              </div>
              <div
                style={{
                  fontSize: 10.5,
                  opacity: 0.8,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {admin.email || "admin@abhm.org"}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              marginTop: 10,
              padding: "3px 10px",
              borderRadius: 999,
              background: "rgba(232,123,39,0.25)",
              color: "#FCD34D",
              fontSize: 10,
              fontWeight: 700,
              position: "relative",
              zIndex: 1,
            }}
          >
            <ShieldCheck size={11} />
            {roleLabel}
          </div>
        </div>
      )} */}

      {/* ===== Nav ===== */}
      <nav className="admin-sidebar-nav">
        {groups.map((group) => (
          <section key={group.title} className="admin-sidebar-group">
            <p className="admin-sidebar-section">{group.title}</p>
            <div className="admin-sidebar-links">
              {group.links.map(({ label, href, icon: Icon, disabled }) => {
                const active =
                  pathname === href ||
                  (href !== "/admin/dashboard" &&
                    pathname.startsWith(href + "/"));

                if (disabled) {
                  return (
                    <span
                      key={href}
                      className="admin-sidebar-link admin-sidebar-link-disabled"
                      aria-disabled="true"
                      title="Coming soon"
                    >
                      <Icon size={17} strokeWidth={1.8} />
                      <span>{label}</span>
                      <span className="admin-sidebar-soon">Soon</span>
                    </span>
                  );
                }

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`admin-sidebar-link ${active ? "active" : ""}`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      {/* ===== Footer ===== */}
      <div className="admin-sidebar-footer">
        <p>Akhil Bharatiya Hindu Mahasabha</p>
        <span>Administration Portal</span>
        <Link
          href="/"
          onClick={onClose}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            marginTop: 10,
            fontSize: 11.5,
            fontWeight: 700,
            color: "#E87B27",
            textDecoration: "none",
          }}
        >
          <ExternalLink size={12} />
          View Public Site
        </Link>
      </div>
    </aside>
  );
}