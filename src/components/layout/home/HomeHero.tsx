"use client";

import { useRef } from "react";
import { ArrowRight, Users } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function HomeHero() {
  const { tr } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section className="hero">
      {/* Poster image — visible while the video loads or if it fails */}
      <div className="hero-poster" aria-hidden="true" />

      {/* Flag video — fades in over the poster once ready */}
      <video
        ref={videoRef}
        src="/images/"
        className="hero-video"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        onLoadedData={(e) => {
          e.currentTarget.classList.add("loaded");
        }}
      />

      {/* Dark gradient overlay */}
      <div className="hero-overlay" />

      <div className="container hero-content">
        <span className="hero-kicker">
          <span />
          {tr("nav.tagline")}
        </span>

        <h1>
          {tr("home.heroTitleLine1")}
          <br />
          <em>{tr("home.heroTitleLine2")}</em>
        </h1>

        <p className="hero-subtitle">{tr("nav.orgName")}</p>
        <p className="hero-description">{tr("home.heroDescription")}</p>

        <div className="hero-actions">
          <a className="btn btn-orange" href="/about">
            {tr("home.heroCtaAbout")}
            <ArrowRight size={17} />
          </a>
          <a className="btn btn-outline" href="/join-us">
            {tr("nav.joinUs")}
            <Users size={17} />
          </a>
        </div>
      </div>

      <div className="hero-bottom">
        <span>{tr("home.valueUnity")}</span>
        <i />
        <span>{tr("home.valueService")}</span>
        <i />
        <span>{tr("home.valueDedication")}</span>
      </div>
    </section>
  );
}