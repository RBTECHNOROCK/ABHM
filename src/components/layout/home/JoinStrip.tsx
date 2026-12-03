"use client";

import { ArrowRight, Users } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function JoinStrip() {
  const { tr } = useLanguage();

  return (
    <section className="join-strip">
      <div className="container join-inner">
        <div className="join-symbol">
          <Users size={32} />
        </div>
        <div>
          <span>{tr("joinStrip.eyebrow")}</span>
          <h2>{tr("joinStrip.title")}</h2>
          <p>{tr("joinStrip.desc")}</p>
        </div>
        <a className="btn btn-light" href="/join-us">
          {tr("joinStrip.cta")} <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}