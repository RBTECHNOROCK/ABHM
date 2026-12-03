"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function HomeIntro() {
  const { tr } = useLanguage();

  return (
    <section className="intro-section section-pad">
      <div className="container intro-grid">
        <div className="intro-art intro-art-photo">
          <video
            src="/images/herointro.webm"
            className="intro-photo"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={tr("nav.orgName")}
          />
        </div>

        <div className="intro-copy">
          <span className="eyebrow">{tr("home.introEyebrow")}</span>
          <h2>{tr("home.introTitle")}</h2>
          <p>{tr("home.introPara1")}</p>
          <p>{tr("home.introPara2")}</p>

          <Link className="btn btn-orange" href="/about">
            {tr("home.introCta")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}