"use client";

import { BookOpen, ShieldCheck, Users, HeartPulse } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
import { useLanguage } from "@/components/providers/LanguageProvider";
import "./Highlights.css";

export function Highlights() {
  const { tr } = useLanguage();

  const items = [
    { icon: BookOpen, key: "dharma" },
    { icon: ShieldCheck, key: "cowSeva" },
    { icon: Users, key: "samaj" },
    { icon: HeartPulse, key: "health" },
  ];

  return (
    <section className="highlights-section">
      <div className="container">
        <SectionTitle
          eyebrow={tr("highlights.eyebrow")}
          title={tr("highlights.title")}
        />
        <div className="highlight-grid">
          {items.map(({ icon: Icon, key }) => (
            <article className="highlight-card" key={key}>
              <div className="highlight-icon">
                <Icon size={28} />
              </div>
              <h3>{tr(`highlights.${key}.title`)}</h3>
              <p>{tr(`highlights.${key}.desc`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}