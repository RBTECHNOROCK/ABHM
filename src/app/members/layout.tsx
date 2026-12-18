"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  User,
  CreditCard,
  Calendar,
  Bell,
  LogOut,
  LayoutDashboard,
  AlertCircle,
  FileText,
  ChevronRight,
} from "lucide-react";
import MemberAuthGuard from "@/components/member/MemberAuthGuard";
import { logout } from "@/lib/auth";
import { api } from "@/lib/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface PaymentInfo {
  paymentStatus: string;
  isPaid: boolean;
  applicationId: string | null;
  planName: string | null;
  validFrom: string | null;
  validUntil: string | null;
}

export interface MemberNotice {
  _id: string;
  title: string;
  titleHi?: string;
  body?: string;
  bodyHi?: string;
  category?: string;
  attachmentUrl?: string;
  publishAt?: string;
  createdAt: string;
}

interface MemberContextValue {
  paymentInfo: PaymentInfo | null;
  isPaid: boolean;
  refreshPayment: () => Promise<void>;
  notices: MemberNotice[];
  noticesLoading: boolean;
  refreshNotices: () => Promise<void>;
}

const MemberContext = createContext<MemberContextValue>({
  paymentInfo: null,
  isPaid: false,
  refreshPayment: async () => {},
  notices: [],
  noticesLoading: true,
  refreshNotices: async () => {},
});

export function useMemberContext() {
  return useContext(MemberContext);
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Notices
  const [notices, setNotices] = useState<MemberNotice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  async function loadPayment() {
    try {
      const res = await api.get<{ success: boolean; data: PaymentInfo }>(
        "/members/me/payment-status"
      );
      if (res?.success && res.data) setPaymentInfo(res.data);
    } catch {
      // ignore — member may not have an application yet
    } finally {
      setLoaded(true);
    }
  }

  async function loadNotices() {
    setNoticesLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: MemberNotice[] }>(
        "/notices?limit=20"
      );
      if (res?.success && Array.isArray(res.data)) {
        setNotices(res.data);
      }
    } catch {
      // ignore
    } finally {
      setNoticesLoading(false);
    }
  }

  useEffect(() => {
    loadPayment();
    loadNotices();
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const navItems = [
    { label: "Dashboard", href: "/members/dashboard", icon: LayoutDashboard },
    { label: "Profile", href: "/members/profile", icon: User },
    { label: "Appointments", href: "/members/appointments", icon: FileText },
    { label: "ID Card", href: "/members/id-card", icon: CreditCard },
    { label: "Plans", href: "/members/plans", icon: Calendar },
    { label: "Notices", href: "/members/notices", icon: Bell },
  ];

  const isPaid = Boolean(paymentInfo?.isPaid);

  // Latest notice for the ticker
  const latestNotice = notices[0];

  return (
    <MemberAuthGuard>
      <MemberContext.Provider
        value={{
          paymentInfo,
          isPaid,
          refreshPayment: loadPayment,
          notices,
          noticesLoading,
          refreshNotices: loadNotices,
        }}
      >
        <div
          style={{
            minHeight: "100vh",
            background: "#f4f6f9",
            fontFamily: "Arial, sans-serif",
          }}
        >
          {/* Top bar */}
          <header
            style={{
              background: "#15274B",
              color: "#fff",
              padding: "14px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Link
              href="/members/dashboard"
              style={{
                color: "#fff",
                textDecoration: "none",
                fontWeight: 800,
                fontSize: 16,
                letterSpacing: 0.3,
              }}
            >
              ABHM Member Portal
            </Link>
            <button
              onClick={handleLogout}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#fff",
                padding: "6px 12px",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <LogOut size={14} />
              Logout
            </button>
          </header>

          {/* Payment alert banner */}
          {loaded && !isPaid && (
            <div
              style={{
                background: "#fef3c7",
                borderBottom: "1px solid #fcd34d",
                padding: "12px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 13,
                color: "#92400e",
                fontWeight: 600,
              }}
            >
              <AlertCircle size={16} />
              <span>
                Your membership payment is{" "}
                <strong>
                  {(paymentInfo?.paymentStatus || "PENDING").toLowerCase()}
                </strong>
                . Complete payment to unlock your ID card, appointment letter,
                and plan upgrades.
              </span>
            </div>
          )}

          {/* Notice ticker — shown on every member page */}
          {latestNotice && (
            <Link
              href="/members/notices"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "#fff",
                borderBottom: "1px solid #e5eaf1",
                padding: "8px 24px",
                textDecoration: "none",
                color: "#334155",
                fontSize: 13,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "2px 8px",
                  background: "#E87B27",
                  color: "#fff",
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: 0.4,
                  flexShrink: 0,
                }}
              >
                <Bell size={11} />
                LATEST
              </span>
              <span
                style={{
                  flex: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontWeight: 600,
                }}
              >
                {latestNotice.titleHi || latestNotice.title}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  color: "#E87B27",
                  fontWeight: 700,
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                View all <ChevronRight size={14} />
              </span>
            </Link>
          )}

          {/* Nav tabs */}
          <nav
            style={{
              background: "#fff",
              borderBottom: "1px solid #e5eaf1",
              padding: "0 24px",
              display: "flex",
              gap: 4,
              overflowX: "auto",
            }}
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              const isLockedTab =
                !isPaid &&
                (item.href === "/members/id-card" ||
                  item.href === "/members/appointments");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "14px 16px",
                    color: active
                      ? "#E87B27"
                      : isLockedTab
                      ? "#cbd5e1"
                      : "#64748b",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: active ? 700 : 600,
                    borderBottom: active
                      ? "2px solid #E87B27"
                      : "2px solid transparent",
                    whiteSpace: "nowrap",
                    position: "relative",
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                  {isLockedTab && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        padding: "2px 5px",
                        background: "#f1f5f9",
                        color: "#94a3b8",
                        borderRadius: 4,
                        letterSpacing: 0.3,
                      }}
                    >
                      LOCKED
                    </span>
                  )}
                  {item.href === "/members/notices" && notices.length > 0 && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "2px 6px",
                        background: "#E87B27",
                        color: "#fff",
                        borderRadius: 10,
                        minWidth: 18,
                        textAlign: "center",
                      }}
                    >
                      {notices.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Page content */}
          <main
            style={{
              maxWidth: 1100,
              margin: "0 auto",
              padding: "28px 24px 60px",
            }}
          >
            {children}
          </main>
        </div>
      </MemberContext.Provider>
    </MemberAuthGuard>
  );
}