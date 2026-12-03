"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Languages,
  LockKeyhole,
  Menu,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { locale, setLocale, tr } = useLanguage();

  // ✅ Now using centralized translation keys
  const links = [
    { label: tr("nav.home"), href: "/" },
    { label: tr("nav.about"), href: "/about" },
    { label: tr("nav.notices"), href: "/notices" },
    { label: tr("nav.members"), href: "/members" },
    { label: tr("nav.movements"), href: "/movements" },
    { label: tr("nav.gallery"), href: "/gallery" },
    { label: tr("nav.impact"), href: "/impact" },
    { label: tr("nav.donation"), href: "/donation" },
    { label: tr("nav.contact"), href: "/contact" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const toggleLanguage = () => setLocale(locale === "hi" ? "en" : "hi");
  const closeMenu = () => setOpen(false);

  // Close mobile menu on route change and on Escape
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
            <Link className="admin-login-btn" href="/admin/login">
              <LockKeyhole size={14} />
              <span>{tr("nav.login")}</span>
            </Link>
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

          <Link className="header-join" href="/join-us">
            {tr("nav.joinUs")}
            <ArrowUpRight size={16} />
          </Link>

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
              <Link className="mobile-cta" href="/join-us" onClick={closeMenu}>
                {tr("nav.applyMembership")}
                <ArrowUpRight size={16} />
              </Link>
              <Link
                className="admin-login-btn"
                href="/admin/login"
                onClick={closeMenu}
              >
                <LockKeyhole size={16} />
                <span>{tr("nav.adminLogin")}</span>
              </Link>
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