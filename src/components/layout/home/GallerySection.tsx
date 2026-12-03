"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
import { useLanguage } from "@/components/providers/LanguageProvider";

const gallery = [
  { key: "dhwaj", imageUrl: "/images/gallary/photo%20(1).jpg", span: "large" },
  { key: "event", imageUrl: "/images/gallary/photo%20(2).jpg", span: "small" },
  { key: "awareness", imageUrl: "/images/gallary/photo%20(4).jpg", span: "small" },
  { key: "seva", imageUrl: "/images/gallary/photo%20(7).jpg", span: "wide" },
];

export function GallerySection() {
  const { tr } = useLanguage();

  return (
    <section className="gallery-section section-pad">
      <div className="container">
        <SectionTitle
          eyebrow={tr("gallery.eyebrow")}
          title={tr("gallery.title")}
          subtitle={tr("gallery.subtitle")}
          link="/gallery"
        />

        <div className="gallery-grid">
          {gallery.map((item, i) => (
            <Link
              href="/gallery"
              className={`gallery-card gallery-card--${item.span}`}
              key={item.key}
              aria-label={tr(`gallery.items.${item.key}`)}
            >
              <Image
                src={item.imageUrl}
                alt={tr(`gallery.items.${item.key}`)}
                fill
                priority={i === 0}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="gallery-image"
              />
              <div className="gallery-scrim" />
              <div className="gallery-content">
                <span className="gallery-index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="gallery-caption">
                  <span className="gallery-caption-text">
                    {tr(`gallery.items.${item.key}`)}
                  </span>
                  <span className="gallery-arrow" aria-hidden="true">
                    <ArrowUpRight size={16} strokeWidth={2.2} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}