"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionTitle } from "./SectionTitle";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./GallerySection.module.css";

const gallery = [
  { key: "dhwaj", imageUrl: "/images/gallery/photo (20).jpeg" },
  { key: "event", imageUrl: "/images/gallery/photo%20(2).jpg" },
  { key: "awareness", imageUrl: "/images/gallery/photo%20(4).jpg" },
  { key: "seva", imageUrl: "/images/gallery/photo%20(7).jpg" },
];

export function GallerySection() {
  const { tr } = useLanguage();

  return (
    <section className={styles.section}>
      <div className="container">
        <SectionTitle
          eyebrow={tr("gallery.eyebrow")}
          title={tr("gallery.title")}
          subtitle={tr("gallery.subtitle")}
          link="/gallery"
        />

        <div className={styles.track}>
          {gallery.map((item, i) => (
            <Link href="/gallery" key={item.key} className={styles.card}>
              
              {/* Image (Pushed to the top) */}
              <div className={styles.imageWrapper}>
                <Image
                  src={item.imageUrl}
                  alt={tr(`gallery.items.${item.key}`)}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 768px) 85vw, 400px"
                  className={styles.image}
                />
              </div>
              
              {/* Floating White Content Box */}
              <div className={styles.content}>
                <div>
                  <span className={styles.tag}>{tr("gallery.eyebrow")}</span>
                  <h3 className={styles.title}>
                    {tr(`gallery.items.${item.key}`)}
                  </h3>
                </div>
                
                <div className={styles.arrowBtn}>
                  <ArrowUpRight size={20} strokeWidth={2.5} />
                </div>
              </div>

            </Link>
          ))}
          
          {/* View All Card */}
          <Link href="/gallery" className={styles.viewAllCard}>
            <div className={styles.viewAllIcon}>
              <ArrowRight size={32} />
            </div>
            <span>{tr("gallery.viewAll")}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}