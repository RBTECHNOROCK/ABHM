"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
} from "lucide-react";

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
  { title: "OVERVIEW", links: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }] },
  {
    title: "MEMBERSHIP",
    links: [
      { label: "Applications", href: "/admin/applications", icon: ClipboardList },
      { label: "Members", href: "/admin/members", icon: Users },
      { label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
      { label: "ID Cards", href: "/admin/id-cards", icon: IdCard },
    ],
  },
  { title: "ORGANIZATION", links: [{ label: "Organization", href: "/admin/organization", icon: Network }] },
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

export default function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className={`admin-sidebar ${open ? "open" : ""}`}>
      {/* ===== Brand (bare logo, no badge) ===== */}
      <div className="admin-sidebar-brand">
        <Link href="/admin/dashboard" className="admin-brand-link" onClick={onClose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo/logo_trans.png"
            alt="Akhil Bharatiya Hindu Mahasabha"
            className="admin-sidebar-logo"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          <span className="admin-brand-text">
            <span className="admin-brand-title">ABHM</span>
            <span className="admin-brand-subtitle">Admin Portal</span>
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

      {/* ===== Nav ===== */}
      <nav className="admin-sidebar-nav">
        {groups.map((group) => (
          <section key={group.title} className="admin-sidebar-group">
            <p className="admin-sidebar-section">{group.title}</p>
            <div className="admin-sidebar-links">
              {group.links.map(({ label, href, icon: Icon, disabled }) => {
                const active =
                  pathname === href ||
                  (href !== "/admin/dashboard" && pathname.startsWith(href + "/"));

                if (disabled) {
                  return (
                    <span
                      key={href}
                      className="admin-sidebar-link admin-sidebar-link-disabled"
                      aria-disabled="true"
                      title="Coming soon"
                    >
                      <Icon size={18} strokeWidth={1.8} />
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
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <p>Akhil Bharatiya Hindu Mahasabha</p>
        <span>Administration Portal</span>
      </div>
    </aside>
  );
}