"use client";

import { ArrowRight, Bell, Megaphone, Trophy, Users } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function QuickLinks() {
  const { tr } = useLanguage();

  const quickLinks = [
    { key: "about", icon: Users, href: "/about" },
    { key: "notices", icon: Bell, href: "/notices" },
    { key: "members", icon: Users, href: "/members" },
    { key: "movements", icon: Megaphone, href: "/movements" },
    { key: "impact", icon: Trophy, href: "/impact" },
  ];

  return (
    <section className="quick-section">
      <div className="container quick-grid">
        {quickLinks.map(({ key, icon: Icon, href }) => (
          <a className="quick-card" href={href} key={key}>
            <span className="quick-icon">
              <Icon size={25} strokeWidth={2.2} />
            </span>
            <strong>{tr(`quickLinks.${key}.title`)}</strong>
            <small>{tr(`quickLinks.${key}.subtitle`)}</small>
            <ArrowRight className="quick-arrow" size={15} />
          </a>
        ))}
      </div>
    </section>
  );
}