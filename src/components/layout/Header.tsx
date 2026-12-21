"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Languages,
  LockKeyhole,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  LayoutDashboard,
  IdCard,
  Bell,
  Calendar,
  Users,
  Settings,
  LogIn,
  Clock,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { api } from "@/lib/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  memberNo?: string;
  photoUrl?: string;
  planName?: string;
  designation?: string;
  approvalStatus?: ApprovalStatus;
}

const AUTH_CACHE_KEY = "abhm_auth_user_v1";
const AUTH_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface AuthCache {
  user: SessionUser;
  at: number;
}

// ---------------------------------------------------------------------------
// Helpers — sessionStorage cache with TTL
// ---------------------------------------------------------------------------
function readAuthCache(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(AUTH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthCache;
    if (!parsed?.user || !parsed?.at) return null;
    if (Date.now() - parsed.at > AUTH_CACHE_TTL_MS) return null;
    return parsed.user;
  } catch {
    return null;
  }
}

function writeAuthCache(user: SessionUser | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      sessionStorage.setItem(
        AUTH_CACHE_KEY,
        JSON.stringify({ user, at: Date.now() }),
      );
    } else {
      sessionStorage.removeItem(AUTH_CACHE_KEY);
    }
  } catch {
    // ignore quota / private mode
  }
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------
export default function Header() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ⚡ Initial user from cache — instant on returning visits
  const [user, setUser] = useState<SessionUser | null>(() => readAuthCache());
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, tr } = useLanguage();

  const links = [
    { label: tr("nav.home"), href: "/" },
    { label: tr("nav.about"), href: "/about" },
    { label: tr("nav.notices"), href: "/notices" },
    { label: tr("nav.members"), href: "/members" },
    { label: tr("nav.movements"), href: "/movements" },
    { label: tr("nav.gallery"), href: "/gallery" },
    { label: tr("nav.blog"), href: "/blog" },
    { label: tr("nav.impact"), href: "/impact" },
    { label: tr("nav.donation"), href: "/donation" },
    { label: tr("nav.contact"), href: "/contact" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const toggleLanguage = () => setLocale(locale === "hi" ? "en" : "hi");
  const closeMenu = () => setOpen(false);

  // ── Mounted gate — skips user UI during SSR so hydration matches ────────
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Auth: read cache first, fetch only if missing or stale ──────────────
  useEffect(() => {
    const cached = readAuthCache();
    if (cached) {
      setUser(cached);
      return;
    }

    let active = true;
    api
      .get<{ success: boolean; data: SessionUser }>("/auth/me")
      .then((res) => {
        if (!active) return;
        const u = res?.success && res.data ? res.data : null;
        setUser(u);
        writeAuthCache(u);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        writeAuthCache(null);
      });

    return () => {
      active = false;
    };
  }, []);

  // ── Close menus on route change ────────────────────────────────────────
  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  // ── Escape closes menus ───────────────────────────────────────────────
  useEffect(() => {
    if (!open && !profileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, profileOpen]);

  // ── Click outside closes dropdown ─────────────────────────────────────
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────
  async function handleLogout() {
    try {
      await api.post("/auth/logout", {});
    } catch {
      // ignore
    }
    setUser(null);
    writeAuthCache(null);
    setProfileOpen(false);
    router.replace("/");
    router.refresh();
  }

  const isAdmin =
    user?.role === "ADMIN" ||
    user?.role === "SUPER_ADMIN" ||
    user?.role === "admin";
  const initial = (user?.name || "स").trim().charAt(0).toUpperCase();
  const approvalStatus = user?.approvalStatus || "APPROVED";

  // Only show Join Us buttons when we've confirmed nobody is logged in.
  // `mounted` prevents SSR/hydration mismatch; `!user` gates on auth state.
  const showJoinButton = mounted && !user;

  // ── SSR-safe render for the right-side auth slot ───────────────────────
  const authSlot = !mounted ? (
    <Link className="admin-login-btn" href="/login">
      <LogIn size={14} />
      <span>Login</span>
    </Link>
  ) : user ? (
    <ProfileChip
      user={user}
      initial={initial}
      isAdmin={isAdmin}
      approvalStatus={approvalStatus}
      profileOpen={profileOpen}
      setProfileOpen={setProfileOpen}
      dropdownRef={dropdownRef}
      onLogout={handleLogout}
    />
  ) : (
    <Link className="admin-login-btn" href="/login">
      <LogIn size={14} />
      <span>{tr("nav.login")}</span>
    </Link>
  );

  return (
    <>
      {/* Utility bar */}
      <div className="topbar">
        <div className="topbar-inner">
          <span className="topbar-tagline">
            <i aria-hidden="true" />
            {tr("nav.tagline")}
          </span>

          <div className="topbar-actions">
            <button
              className="language-toggle"
              onClick={toggleLanguage}
              aria-label="Change language"
            >
              <Languages size={14} />
              {locale === "hi" ? "English" : "हिन्दी"}
            </button>
            <span className="topbar-divider" aria-hidden="true" />
            {authSlot}
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" onClick={closeMenu}>
            <Image
              src="/images/logo/logo_trans.png"
              alt="Akhil Bharatiya Hindu Mahasabha logo"
              width={90}
              height={90}
              priority
            />
            <span className="brand-copy">
              <strong>{tr("nav.orgName")}</strong>
              <small>{tr("nav.orgMotto")}</small>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((item) => (
              <Link
                className={isActive(item.href) ? "active" : ""}
                aria-current={isActive(item.href) ? "page" : undefined}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Hide Join Us button when a user (admin or member) is logged in */}
          {showJoinButton && (
            <Link className="header-join" href="/join-us">
              {tr("nav.joinUs")}
              <ArrowUpRight size={16} />
            </Link>
          )}

          <button
            className="menu-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>

        {open && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {user && mounted && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  margin: "8px 12px 10px",
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #0b1d45, #15274B)",
                  color: "#fff",
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: user.photoUrl
                      ? "#fff"
                      : "linear-gradient(135deg, #E87B27, #cf681a)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 800,
                    overflow: "hidden",
                    flexShrink: 0,
                    border: "2px solid rgba(255,255,255,0.4)",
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
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                    {user.name}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.8 }}>{user.email}</div>
                </div>
              </div>
            )}

            {links.map((item) => (
              <Link
                className={isActive(item.href) ? "active" : ""}
                href={item.href}
                key={item.href}
                onClick={closeMenu}
              >
                {item.label}
                <ChevronRight size={16} />
              </Link>
            ))}

            <div className="mobile-nav-actions">
              {/* Hide Join Us mobile button when logged in */}
              {showJoinButton && (
                <Link
                  className="mobile-cta"
                  href="/join-us"
                  onClick={closeMenu}
                >
                  {tr("nav.applyMembership")}
                  <ArrowUpRight size={16} />
                </Link>
              )}

              {mounted && user ? (
                <>
                  <Link
                    className="mobile-cta"
                    href={isAdmin ? "/admin/dashboard" : "/members/dashboard"}
                    onClick={closeMenu}
                    style={{
                      background: "linear-gradient(135deg, #E87B27, #cf681a)",
                    }}
                  >
                    <LayoutDashboard size={15} /> डैशबोर्ड
                  </Link>
                  <button
                    onClick={() => {
                      closeMenu();
                      handleLogout();
                    }}
                    className="admin-login-btn"
                    style={{ color: "#dc2626", borderColor: "#fecaca" }}
                  >
                    <LogOut size={15} />
                    <span>लॉग आउट</span>
                  </button>
                </>
              ) : (
                <Link
                  className="admin-login-btn"
                  href="/login"
                  onClick={closeMenu}
                >
                  <LockKeyhole size={16} />
                  <span>{tr("nav.adminLogin")}</span>
                </Link>
              )}

              <button
                className="language-toggle mobile-language"
                onClick={toggleLanguage}
              >
                <Languages size={15} /> {tr("nav.switchToEnglish")}
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

// ---------------------------------------------------------------------------
// Profile chip (extracted for cleanliness + memo potential)
// ---------------------------------------------------------------------------
function ProfileChip({
  user,
  initial,
  isAdmin,
  approvalStatus,
  profileOpen,
  setProfileOpen,
  dropdownRef,
  onLogout,
}: {
  user: SessionUser;
  initial: string;
  isAdmin: boolean;
  approvalStatus: ApprovalStatus;
  profileOpen: boolean;
  setProfileOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  onLogout: () => void;
}) {
  return (
    <div ref={dropdownRef} style={{ position: "relative" }}>
      <button
        onClick={() => setProfileOpen((v) => !v)}
        aria-expanded={profileOpen}
        aria-label="Open profile menu"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "4px 10px 4px 4px",
          borderRadius: 999,
          background: "#fff",
          border: "1px solid #e5eaf1",
          cursor: "pointer",
          boxShadow: profileOpen ? "0 4px 14px rgba(21,39,75,0.10)" : "none",
          transition: "all 0.18s ease",
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: user.photoUrl
              ? "#fff"
              : "linear-gradient(135deg, #15274B, #243e70)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            overflow: "hidden",
            border: "2px solid #E87B27",
            flexShrink: 0,
          }}
        >
          {user.photoUrl ? (
            <img
              src={user.photoUrl}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            initial
          )}
        </div>
        <span
          style={{
            fontSize: 12.5,
            fontWeight: 700,
            color: "#15274B",
            maxWidth: 90,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown
          size={14}
          color="#64748b"
          style={{
            transition: "transform 0.2s ease",
            transform: profileOpen ? "rotate(180deg)" : "rotate(0)",
          }}
        />
      </button>

      {profileOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            right: 0,
            width: 300,
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: 16,
            boxShadow: "0 18px 50px rgba(21,39,75,0.16)",
            overflow: "hidden",
            zIndex: 200,
          }}
        >
          {/* Identity block */}
          <div
            style={{
              background: "linear-gradient(135deg, #0b1d45, #15274B)",
              padding: "16px 16px 14px",
              color: "#fff",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -40,
                right: -40,
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: "rgba(232,123,39,0.14)",
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  background: user.photoUrl
                    ? "#fff"
                    : "linear-gradient(135deg, #E87B27, #cf681a)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  fontWeight: 800,
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "2px solid rgba(255,255,255,0.4)",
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
                    fontSize: 14,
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
                    fontSize: 11,
                    opacity: 0.8,
                    marginTop: 2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user.email}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 5,
                    marginTop: 7,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      padding: "2px 9px",
                      borderRadius: 999,
                      background: isAdmin
                        ? "#E87B27"
                        : "rgba(255,255,255,0.15)",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {isAdmin ? "Admin" : user.planName || "सदस्य"}
                  </span>
                  {user.memberNo && (
                    <span
                      style={{
                        padding: "2px 9px",
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.15)",
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {user.memberNo}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!isAdmin && approvalStatus !== "APPROVED" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 10,
                  padding: "5px 9px",
                  borderRadius: 8,
                  background:
                    approvalStatus === "PENDING"
                      ? "rgba(232,123,39,0.25)"
                      : "rgba(220,38,38,0.25)",
                  color: approvalStatus === "PENDING" ? "#FCD34D" : "#FECACA",
                  fontSize: 11,
                  fontWeight: 700,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {approvalStatus === "PENDING" ? (
                  <Clock size={12} />
                ) : (
                  <XCircle size={12} />
                )}
                {approvalStatus === "PENDING"
                  ? "स्वीकृति लंबित"
                  : "आवेदन अस्वीकृत"}
              </div>
            )}
          </div>

          {/* Menu links */}
          <div style={{ padding: "6px" }}>
            {isAdmin ? (
              <>
                <DropdownItem
                  href="/admin/dashboard"
                  icon={LayoutDashboard}
                  label="Admin Dashboard"
                  highlight
                />
                <DropdownItem
                  href="/admin/applications"
                  icon={Users}
                  label="Applications"
                />
                <DropdownItem
                  href="/admin/members"
                  icon={User}
                  label="Members"
                />
                <DropdownItem
                  href="/admin/settings"
                  icon={Settings}
                  label="Settings"
                />
              </>
            ) : (
              <>
                <DropdownItem
                  href="/members/dashboard"
                  icon={LayoutDashboard}
                  label="डैशबोर्ड"
                  highlight
                />
                <DropdownItem
                  href="/members/profile"
                  icon={User}
                  label="मेरी प्रोफ़ाइल"
                />
                <DropdownItem
                  href="/members/id-card"
                  icon={IdCard}
                  label="सदस्यता कार्ड"
                />
                <DropdownItem
                  href="/members/notices"
                  icon={Bell}
                  label="सूचनाएँ"
                />
                <DropdownItem
                  href="/members/appointments"
                  icon={Calendar}
                  label="नियुक्तियाँ"
                />
              </>
            )}
          </div>

          {/* Logout */}
          <div
            style={{
              borderTop: "1px solid #e5eaf1",
              padding: "6px",
            }}
          >
            <button
              onClick={onLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                width: "100%",
                padding: "9px 11px",
                border: "none",
                borderRadius: 9,
                background: "transparent",
                color: "#dc2626",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.18s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#fee2e2")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <LogOut size={15} />
              लॉग आउट
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dropdown item
// ---------------------------------------------------------------------------
function DropdownItem({
  href,
  icon: Icon,
  label,
  highlight,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 11px",
        borderRadius: 9,
        fontSize: 13,
        fontWeight: 600,
        color: highlight ? "#E87B27" : "#15274B",
        background: highlight ? "#fff0e2" : "transparent",
        textDecoration: "none",
        transition: "background 0.18s ease",
      }}
      onMouseEnter={(e) => {
        if (!highlight) e.currentTarget.style.background = "#f6f8fc";
      }}
      onMouseLeave={(e) => {
        if (!highlight) e.currentTarget.style.background = "transparent";
      }}
    >
      <Icon size={15} color={highlight ? "#E87B27" : "#64748b"} />
      {label}
    </Link>
  );
}