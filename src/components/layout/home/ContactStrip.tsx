"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function ContactStrip() {
  const { tr } = useLanguage();

  return (
    <section className="contact-strip">
      <div className="container contact-grid">
        <div>
          <MapPin size={20} />
          <span>
            <strong>{tr("contactStrip.office")}</strong>
            <small>{tr("contactStrip.officeDesc")}</small>
          </span>
        </div>
        <div>
          <Phone size={20} />
          <span>
            <strong>{tr("contactStrip.contact")}</strong>
            <small>{tr("contactStrip.contactDesc")}</small>
          </span>
        </div>
        <div>
          <Mail size={20} />
          <span>
            <strong>{tr("contactStrip.email")}</strong>
            <small>{tr("contactStrip.emailDesc")}</small>
          </span>
        </div>
      </div>
    </section>
  );
}