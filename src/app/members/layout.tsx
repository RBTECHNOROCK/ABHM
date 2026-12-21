"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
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
  Clock,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import MemberAuthGuard from "@/components/member/MemberAuthGuard";
import { logout } from "@/lib/auth";
import { api } from "@/lib/api";
import { ABHMLogo } from "@/components/brand/ABHMLogo";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface PaymentInfo {
  paymentStatus: string;
  isPaid: boolean;
  applicationId: string | null;
  applicationNo?: string | null;
  planId?: string | null;
  planName: string | null;
  validFrom: string | null;
  validUntil: string | null;
  approvalStatus?: "PENDING" | "APPROVED" | "REJECTED";
  approvalNote?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  memberNo?: string;
  photoUrl?: string;
  phone?: string;
  state?: string;
  district?: string;
  role?: string;
  status?: string;
  approvalStatus?: "PENDING" | "APPROVED" | "REJECTED";
  approvalNote?: string;
  planName?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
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
  isApproved: boolean;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  user: SessionUser | null;
  refreshPayment: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshAll: () => Promise<void>;
  notices: MemberNotice[];
  noticesLoading: boolean;
  refreshNotices: () => Promise<void>;
}

const MemberContext = createContext<MemberContextValue>({
  paymentInfo: null,
  isPaid: false,
  isApproved: true,
  approvalStatus: "APPROVED",
  user: null,
  refreshPayment: async () => {},
  refreshUser: async () => {},
  refreshAll: async () => {},
  notices: [],
  noticesLoading: true,
  refreshNotices: async () => {},
});

export function useMemberContext() {
  return useContext(MemberContext);
}

// ---------------------------------------------------------------------------
// Colour contract
// ---------------------------------------------------------------------------
const C = {
  navy: "#15274B",
  navyDark: "#0b1d45",
  navyLight: "#243e70",
  orange: "#E87B27",
  orangeDark: "#cf681a",
  orangeSoft: "#fff0e2",
  bg: "#f4f6f9",
  white: "#ffffff",
  text: "#1e293b",
  muted: "#64748b",
  border: "#e5eaf1",
  warning: "#b45309",
  warningBg: "#fef3c7",
  danger: "#dc2626",
};

const SIDEBAR_WIDTH = 264;

// ===========================================================================
// OUTER LAYOUT — decides which shell to render
// ===========================================================================
export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // ── Public directory page — DO NOT render portal shell ──
  // The bare `/members` route is the public "Members & Officers" listing,
  // NOT part of the authenticated member portal.
  if (pathname === "/members") {
    return <>{children}</>;
  }

  // ── Portal routes — full shell (guard + sidebar + topbar + banner) ──
  return <MemberPortalShell>{children}</MemberPortalShell>;
}

// ===========================================================================
// INNER PORTAL SHELL — owns all state hooks + JSX
// ===========================================================================
function MemberPortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notices, setNotices] = useState<MemberNotice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  const refreshPayment = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: PaymentInfo }>(
        "/members/me/payment-status",
      );
      if (res?.success && res.data) setPaymentInfo(res.data);
    } catch {
      // ignore — guard handles auth
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: SessionUser }>(
        "/members/me",
      );
      if (res?.success && res.data) setUser(res.data);
    } catch {
      // ignore
    }
  }, []);

  const refreshNotices = useCallback(async () => {
    setNoticesLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: MemberNotice[] }>(
        "/notices?limit=20",
      );
      if (res?.success && Array.isArray(res.data)) setNotices(res.data);
    } catch {
      // ignore
    } finally {
      setNoticesLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshPayment(), refreshUser()]);
    setLoaded(true);
  }, [refreshPayment, refreshUser]);

  // Load on mount
  useEffect(() => {
    refreshAll();
    refreshNotices();
  }, [refreshAll, refreshNotices]);

  // Refetch when path changes — after payment verify or route navigation
  useEffect(() => {
    refreshAll();
  }, [pathname, refreshAll]);

  // Auto-close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile sidebar open
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      const next = pathname && pathname !== "/login" ? pathname : "";
      router.replace(
        next ? `/login?next=${encodeURIComponent(next)}` : "/login",
      );
      router.refresh();
    }
  }

  const navItems = [
    {
      label: "डैशबोर्ड",
      en: "Dashboard",
      href: "/members/dashboard",
      icon: LayoutDashboard,
    },
    { label: "प्रोफ़ाइल", en: "Profile", href: "/members/profile", icon: User },
    {
      label: "नियुक्तियाँ",
      en: "Appointments",
      href: "/members/appointments",
      icon: FileText,
    },
    {
      label: "सदस्यता कार्ड",
      en: "ID Card",
      href: "/members/id-card",
      icon: CreditCard,
    },
    {
      label: "योजनाएँ",
      en: "Plans",
      href: "/members/plans",
      icon: Calendar,
    },
    { label: "सूचनाएँ", en: "Notices", href: "/members/notices", icon: Bell },
  ];

  const isPaid = Boolean(paymentInfo?.isPaid);
  const rawApproval =
    user?.approvalStatus || paymentInfo?.approvalStatus || "APPROVED";
  const approvalStatus: "PENDING" | "APPROVED" | "REJECTED" = rawApproval;
  const isApproved = approvalStatus === "APPROVED";
  const isPending = approvalStatus === "PENDING";
  const isRejected = approvalStatus === "REJECTED";
  const latestNotice = notices[0];
  const initial = (user?.name || "स").trim().charAt(0).toUpperCase();

  return (
    <MemberAuthGuard>
      <MemberContext.Provider
        value={{
          paymentInfo,
          isPaid,
          isApproved,
          approvalStatus,
          user,
          refreshPayment,
          refreshUser,
          refreshAll,
          notices,
          noticesLoading,
          refreshNotices,
        }}
      >
        <div
          style={{
            minHeight: "100vh",
            background: C.bg,
            fontFamily: "'Inter','Noto Sans Devanagari',Arial,sans-serif",
            color: C.text,
          }}
        >
          {/* ═══════════ MOBILE TOP BAR ═══════════ */}
          <header className="abhm-mobile-topbar">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 10,
                border: `1px solid ${C.border}`,
                background: "#fff",
                color: C.navy,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <Menu size={20} />
            </button>
            <Link
              href="/members/dashboard"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                textDecoration: "none",
                color: C.navy,
                fontWeight: 800,
                fontSize: 15,
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "#fff",
                  border: `1px solid ${C.border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 2,
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                <ABHMLogo variant="mark" size={28} />
              </div>
              <span
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                सदस्य पोर्टल
              </span>
            </Link>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: user?.photoUrl
                  ? "#fff"
                  : `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 800,
                overflow: "hidden",
                border: `2px solid ${C.orange}`,
                flexShrink: 0,
              }}
            >
              {user?.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                initial
              )}
            </div>
          </header>

          {/* ═══════════ SIDEBAR ═══════════ */}
          <aside className={mobileOpen ? "abhm-sidebar open" : "abhm-sidebar"}>
            <div className="abhm-sidebar-brand">
              <Link
                href="/members/dashboard"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  textDecoration: "none",
                  color: "inherit",
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: "#fff",
                    border: `1px solid ${C.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 3,
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  <ABHMLogo variant="mark" size={32} />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    lineHeight: 1.2,
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: C.navy,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    सदस्य पोर्टल
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: C.orange,
                      letterSpacing: 0.3,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    ABHM Member
                  </span>
                </div>
              </Link>

              <button
                onClick={() => setMobileOpen(false)}
                className="abhm-sidebar-close"
                aria-label="Close menu"
                style={{
                  display: "none",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 32,
                  height: 32,
                  border: "none",
                  background: "transparent",
                  color: C.navy,
                  cursor: "pointer",
                  borderRadius: 8,
                  flexShrink: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            {user && (
              <div className="abhm-sidebar-identity">
                <div
                  style={{
                    position: "absolute",
                    top: -30,
                    right: -30,
                    width: 90,
                    height: 90,
                    borderRadius: "50%",
                    background: "rgba(232,123,39,0.14)",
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
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: user.photoUrl
                        ? "#fff"
                        : `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      fontWeight: 800,
                      overflow: "hidden",
                      flexShrink: 0,
                      border: `2px solid rgba(255,255,255,0.4)`,
                    }}
                  >
                    {user.photoUrl ? (
                      <img
                        src={user.photoUrl}
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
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
                      {user.name}
                    </div>
                    <div
                      style={{
                        fontSize: 10.5,
                        opacity: 0.8,
                        marginTop: 2,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.memberNo || user.email}
                    </div>
                  </div>
                </div>

                {isPending && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      marginTop: 8,
                      padding: "3px 9px",
                      borderRadius: 999,
                      background: "rgba(232,123,39,0.25)",
                      color: "#FCD34D",
                      fontSize: 10,
                      fontWeight: 700,
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    <Clock size={10} />
                    स्वीकृति लंबित
                  </div>
                )}
                {isRejected && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      marginTop: 8,
                      padding: "3px 9px",
                      borderRadius: 999,
                      background: "rgba(220,38,38,0.25)",
                      color: "#FECACA",
                      fontSize: 10,
                      fontWeight: 700,
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    <AlertCircle size={10} />
                    आवेदन अस्वीकृत
                  </div>
                )}
              </div>
            )}

            <nav className="abhm-sidebar-nav">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                const isLockedTab =
                  (!isPaid || !isApproved) &&
                  (item.href === "/members/id-card" ||
                    item.href === "/members/appointments");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      padding: "10px 12px",
                      borderRadius: 10,
                      fontSize: 13.5,
                      fontWeight: active ? 700 : 600,
                      color: active
                        ? C.orange
                        : isLockedTab
                          ? "#94a3b8"
                          : "#475569",
                      background: active ? C.orangeSoft : "transparent",
                      textDecoration: "none",
                      transition: "all 0.18s ease",
                      flexShrink: 0,
                    }}
                  >
                    <Icon
                      size={16}
                      color={active ? C.orange : undefined}
                      style={{ flexShrink: 0 }}
                    />
                    <span
                      style={{
                        flex: 1,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.label}
                    </span>

                    {isLockedTab && (
                      <span
                        style={{
                          fontSize: 9,
                          fontWeight: 800,
                          padding: "2px 6px",
                          background: "#e2e8f0",
                          color: "#64748b",
                          borderRadius: 5,
                          letterSpacing: 0.3,
                          flexShrink: 0,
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
                          padding: "1px 7px",
                          background: C.orange,
                          color: "#fff",
                          borderRadius: 999,
                          minWidth: 18,
                          textAlign: "center",
                          flexShrink: 0,
                        }}
                      >
                        {notices.length}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="abhm-sidebar-footer">
              <Link
                href="/"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: "10px 12px",
                  border: "none",
                  borderRadius: 10,
                  background: "transparent",
                  color: C.navy,
                  fontSize: 13.5,
                  fontWeight: 700,
                  textDecoration: "none",
                  transition: "background 0.18s ease",
                }}
              >
                <ExternalLink size={16} style={{ flexShrink: 0 }} />
                <span>मुख्य साइट पर जाएँ</span>
              </Link>

              <button
                onClick={handleLogout}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: "10px 12px",
                  border: "none",
                  borderRadius: 10,
                  background: "transparent",
                  color: C.danger,
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.18s ease",
                }}
              >
                <LogOut size={16} style={{ flexShrink: 0 }} />
                <span>लॉग आउट</span>
              </button>
            </div>
          </aside>

          {mobileOpen && (
            <div
              className="abhm-sidebar-overlay"
              onClick={() => setMobileOpen(false)}
            />
          )}

          {/* ═══════════ MAIN AREA ═══════════ */}
          <div className="abhm-main-wrap">
            {latestNotice && (
              <Link
                href="/members/notices"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#fff",
                  borderBottom: `1px solid ${C.border}`,
                  padding: "9px 20px",
                  textDecoration: "none",
                  color: C.text,
                  fontSize: 12.5,
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "2px 8px",
                    background: C.orange,
                    color: "#fff",
                    borderRadius: 5,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: 0.4,
                    flexShrink: 0,
                  }}
                >
                  <Bell size={10} />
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
                    gap: 2,
                    color: C.orange,
                    fontWeight: 700,
                    fontSize: 12,
                    flexShrink: 0,
                  }}
                >
                  सभी देखें <ChevronRight size={13} />
                </span>
              </Link>
            )}

            {loaded && (!isPaid || isPending || isRejected) && (
              <div
                style={{
                  background: isRejected ? "#fee2e2" : C.warningBg,
                  borderBottom: `1px solid ${
                    isRejected ? "#fecaca" : "#fcd34d"
                  }`,
                  padding: "9px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 12.5,
                  color: isRejected ? C.danger : C.warning,
                  fontWeight: 600,
                }}
              >
                {isPending ? <Clock size={15} /> : <AlertCircle size={15} />}
                <span>
                  {isRejected
                    ? "आपका आवेदन अस्वीकृत कर दिया गया है — कृपया संगठन से संपर्क करें।"
                    : isPending
                      ? "सदस्यता स्वीकृति लंबित है — आईडी कार्ड और नियुक्ति पत्र स्वीकृति के बाद अनलॉक होंगे।"
                      : `भुगतान ${(
                          paymentInfo?.paymentStatus || "PENDING"
                        ).toLowerCase()} है — कृपया भुगतान पूर्ण करें।`}
                </span>
              </div>
            )}

            <main className="abhm-content">{children}</main>
          </div>

          {/* ═══════════ GLOBAL RESPONSIVE CSS ═══════════ */}
          <style jsx global>{`
            .abhm-sidebar {
              position: fixed;
              top: 0;
              bottom: 0;
              left: 0;
              width: ${SIDEBAR_WIDTH}px;
              background: #ffffff;
              border-right: 1px solid ${C.border};
              display: flex;
              flex-direction: column;
              z-index: 200;
              overflow: hidden;
            }

            .abhm-sidebar-brand {
              flex: 0 0 auto;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              padding: 16px 16px 14px;
              border-bottom: 1px solid ${C.border};
            }

            .abhm-sidebar-identity {
              flex: 0 0 auto;
              margin: 12px 12px 4px;
              padding: 12px;
              border-radius: 14px;
              background: linear-gradient(135deg, ${C.navyDark}, ${C.navy});
              color: #fff;
              position: relative;
              overflow: hidden;
            }

            .abhm-sidebar-nav {
              flex: 1 1 auto;
              min-height: 0;
              overflow-y: auto;
              padding: 12px 12px 12px;
              display: flex;
              flex-direction: column;
              gap: 3px;
            }

            .abhm-sidebar-nav::-webkit-scrollbar {
              width: 4px;
            }

            .abhm-sidebar-nav::-webkit-scrollbar-thumb {
              background: #e2e8f0;
              border-radius: 999px;
            }

            .abhm-sidebar-footer {
              flex: 0 0 auto;
              padding: 10px 12px 14px;
              border-top: 1px solid ${C.border};
              display: flex;
              flex-direction: column;
              gap: 4px;
              background: #fff;
            }

            .abhm-main-wrap {
              margin-left: ${SIDEBAR_WIDTH}px;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              min-width: 0;
            }

            .abhm-content {
              flex: 1;
              max-width: 1320px;
              width: 100%;
              margin: 0 auto;
              padding: 24px 28px 64px;
              min-width: 0;
            }

            .abhm-mobile-topbar {
              display: none;
              position: sticky;
              top: 0;
              z-index: 150;
              align-items: center;
              justify-content: space-between;
              gap: 10px;
              background: #fff;
              border-bottom: 1px solid ${C.border};
              padding: 10px 14px;
              height: 60px;
            }

            .abhm-sidebar-close {
              display: none;
            }

            .abhm-sidebar-overlay {
              display: none;
            }

            @media (max-width: 1024px) {
              .abhm-sidebar {
                transform: translateX(-100%);
                transition: transform 0.25s ease;
                box-shadow: 0 20px 60px rgba(15, 23, 42, 0.18);
              }
              .abhm-sidebar.open {
                transform: translateX(0);
              }
              .abhm-sidebar-close {
                display: inline-flex !important;
              }
              .abhm-main-wrap {
                margin-left: 0;
              }
              .abhm-mobile-topbar {
                display: flex;
              }
              .abhm-sidebar-overlay {
                display: block;
                position: fixed;
                inset: 0;
                background: rgba(11, 29, 69, 0.45);
                z-index: 190;
                backdrop-filter: blur(2px);
              }
              .abhm-content {
                padding: 18px 16px 56px;
              }
            }
          `}</style>
        </div>
      </MemberContext.Provider>
    </MemberAuthGuard>
  );
}
