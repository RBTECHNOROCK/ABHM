"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function Footer() {
  const { tr } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container footer-main" style={{ paddingTop: "32px", paddingBottom: "24px" }}>
        
        {/* Brand Column */}
        <div className="footer-brand">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <Image
              src="/images/logo/logo_trans.png"
              alt={tr("footer.orgName")}
              width={65}
              height={65}
              style={{ borderRadius: "50%", background: "#fff", padding: "3px", flexShrink: 0 }}
            />
            <div>
              <h3 style={{ margin: 0, fontSize: "18px", color: "#fff", lineHeight: "1.2" }}>
                {tr("footer.orgName")}
              </h3>
              <span style={{ fontSize: "12.5px", color: "var(--hero-gold)", fontWeight: 600, display: "block", marginTop: "2px", lineHeight: "1.2" }}>
                {tr("footer.motto")}
              </span>
            </div>
          </div>
          <p style={{ marginTop: "8px", lineHeight: "1.4", fontSize: "12.5px", color: "#aebdce" }}>
            {tr("footer.description")}
          </p>
        </div>

        {/* Quick Links Column */}
        <div className="footer-links">
          <h4 style={{ marginBottom: "10px", fontSize: "13px" }}>{tr("footer.quickLinks")}</h4>
          <Link href="/about" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.about")}</Link>
          <Link href="/notices" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.notices")}</Link>
          <Link href="/members" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.members")}</Link>
          <Link href="/gallery" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.gallery")}</Link>
        </div>

        {/* Get Involved Column */}
        <div className="footer-links">
          <h4 style={{ marginBottom: "10px", fontSize: "13px" }}>{tr("footer.getInvolved")}</h4>
          <Link href="/join-us" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.joinUs")}</Link>
          <Link href="/movements" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.movements")}</Link>
          <Link href="/donation" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.donation")}</Link>
          <Link href="/contact" style={{ lineHeight: "1.3", marginBottom: "6px", display: "block", fontSize: "12px" }}>{tr("nav.contact")}</Link>
        </div>

        {/* Contact Information Column */}
        <div className="footer-contact">
          <h4 style={{ marginBottom: "10px", fontSize: "13px" }}>{tr("footer.contactUs")}</h4>
          
          <p style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "10px", lineHeight: "1.4", fontSize: "12px" }}>
            <MapPin size={15} style={{ marginTop: "1px", flexShrink: 0, color: "var(--hero-gold)" }} />
            <span>{tr("footer.address")}</span>
          </p>
          
          <p style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", lineHeight: "1.4", fontSize: "12px" }}>
            <Phone size={15} style={{ flexShrink: 0, color: "var(--hero-gold)" }} />
            <a href="tel:+919410446096" style={{ color: "inherit", textDecoration: "none" }}>
              +91 94104 46096
            </a>
          </p>
          
          <p style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", lineHeight: "1.4", fontSize: "12px" }}>
            <Mail size={15} style={{ flexShrink: 0, color: "var(--hero-gold)" }} />
            <a href="mailto:vijaynarayanabhm@gmail.com" style={{ color: "inherit", textDecoration: "none" }}>
              vijaynarayanabhm@gmail.com
            </a>
          </p>

          {/* Social Links */}
          <div className="socials" style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <a href="https://www.facebook.com/Akhilbharityahindumahasabha" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style={{ width: "28px", height: "28px" }}>
              <Facebook size={15} />
            </a>
            <a href="https://x.com/Hindu_Mahasbha" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" style={{ width: "28px", height: "28px" }}>
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{ width: "28px", height: "28px" }}>
              <Instagram size={15} />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style={{ width: "28px", height: "28px" }}>
              <Youtube size={15} />
            </a>
          </div>
        </div>
        
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom" style={{ padding: "10px 0" }}>
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span style={{ lineHeight: "1.3", fontSize: "11px" }}>
            © {new Date().getFullYear()} {tr("footer.copyright")}
          </span>
          <span style={{ lineHeight: "1.3", fontSize: "11px" }}>
            {tr("footer.organizationService")}
          </span>
          <span
            style={{
              lineHeight: "1.3",
              fontSize: "11px",
              opacity: 0.85,
            }}
          >
            Designed & Developed by{" "}
            <a
              href="https://www.varchasvindia.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "var(--hero-gold)",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Varchasv India
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}