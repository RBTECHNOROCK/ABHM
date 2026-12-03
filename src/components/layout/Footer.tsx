"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function Footer() {
  const { tr } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Image
            src="/images/logo/logo_trans.png"
            alt={tr("footer.orgName")}
            width={76}
            height={76}
          />
          <h3>{tr("footer.orgName")}</h3>
          <p>{tr("footer.description")}</p>
        </div>

        <div className="footer-links">
          <h4>{tr("footer.quickLinks")}</h4>
          <Link href="/about">{tr("nav.about")}</Link>
          <Link href="/notices">{tr("nav.notices")}</Link>
          <Link href="/members">{tr("nav.members")}</Link>
          <Link href="/gallery">{tr("nav.gallery")}</Link>
        </div>

        <div className="footer-links">
          <h4>{tr("footer.getInvolved")}</h4>
          <Link href="/join-us">{tr("nav.joinUs")}</Link>
          <Link href="/movements">{tr("nav.movements")}</Link>
          <Link href="/donation">{tr("nav.donation")}</Link>
          <Link href="/contact">{tr("nav.contact")}</Link>
        </div>

        <div className="footer-contact">
          <h4>{tr("footer.contactUs")}</h4>
          <p style={{ alignItems: "flex-start" }}>
            <MapPin size={16} style={{ marginTop: "2px" }} />
            <span>{tr("footer.address")}</span>
          </p>
          <p>
            <Phone size={16} />
            <a href="tel:+919654667173" style={{ color: "inherit", textDecoration: "none" }}>
              +91 96546 67173
            </a>
          </p>
          <p>
            <Mail size={16} />
            <a href="mailto:jagdishwardasji@gmail.com" style={{ color: "inherit", textDecoration: "none" }}>
              jagdishwardasji@gmail.com
            </a>
          </p>

          <div className="socials">
            <a href="https://www.facebook.com/Akhilbharityahindumahasabha" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <Facebook />
            </a>
            <a href="https://x.com/@Hindu_Mahasbha" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <Instagram />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
              <Youtube />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <span>
            © {new Date().getFullYear()} {tr("footer.copyright")}
          </span>
          <span>{tr("footer.organizationService")}</span>
        </div>
      </div>
    </footer>
  );
}