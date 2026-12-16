"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { use } from "react";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Share2,
  Clock,
} from "lucide-react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./MovementDetail.module.css";

interface ApiMovement {
  _id: string;
  title: string;
  titleHi?: string;
  slug: string;
  description?: string;
  coverImage?: string;
  startDate?: string;
  endDate?: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  updates?: Array<{
    date?: string;
    title?: string;
    titleHi?: string;
    description?: string;
    descriptionHi?: string;
  }>;
  createdAt: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

function formatDate(d: string | undefined | null): { en: string; hi: string } {
  if (!d) return { en: "", hi: "" };
  const date = new Date(d);
  if (isNaN(date.getTime())) return { en: "", hi: "" };
  return {
    en: new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date),
    hi: new Intl.DateTimeFormat("hi-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date),
  };
}

function formatDateRange(
  start: string | undefined,
  end: string | undefined
): { en: string; hi: string } {
  const s = start ? formatDate(start) : { en: "", hi: "" };
  const e = end ? formatDate(end) : { en: "", hi: "" };
  if (!s.en && !e.en) return { en: "Ongoing", hi: "सतत" };
  if (s.en && !e.en) return s;
  if (!s.en && e.en) return e;
  return {
    en: `${s.en} – ${e.en}`,
    hi: `${s.hi} – ${e.hi}`,
  };
}

export default function MovementDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { locale } = useLanguage();
  const isHindi = locale === "hi";

  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [movement, setMovement] = useState<ApiMovement | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetch(`${API_URL}/movements/slug/${encodeURIComponent(slug)}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && payload.data) {
          setMovement(payload.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  async function handleShare() {
    if (!movement) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({
          title: isHindi ? movement.titleHi || movement.title : movement.title,
          url,
        });
      } catch {
        // user cancelled — ignore
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      alert(isHindi ? "लिंक कॉपी हो गया" : "Link copied");
    }
  }

  if (loading) {
    return (
      <ContentSection>
        <div style={{ textAlign: "center", padding: "100px 20px", color: "#64748b" }}>
          {isHindi ? "लोड हो रहा है..." : "Loading..."}
        </div>
      </ContentSection>
    );
  }

  if (notFound || !movement) {
    return (
      <ContentSection>
        <div style={{ textAlign: "center", padding: "100px 20px" }}>
          <h1 style={{ fontSize: 32, marginBottom: 16 }}>
            {isHindi ? "गतिविधि नहीं मिली" : "Movement Not Found"}
          </h1>
          <p style={{ color: "#64748b", marginBottom: 24 }}>
            {isHindi
              ? "यह आंदोलन मौजूद नहीं है या हटा दिया गया है।"
              : "This movement doesn't exist or has been removed."}
          </p>
          <Link
            href="/movements"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "#E87B27",
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} />
            {isHindi ? "सभी गतिविधियाँ देखें" : "Back to Movements"}
          </Link>
        </div>
      </ContentSection>
    );
  }

  const title = isHindi ? movement.titleHi || movement.title : movement.title;
  const description = movement.description || "";
  const dateRange = formatDateRange(movement.startDate, movement.endDate);
  const date = isHindi ? dateRange.hi : dateRange.en;

  return (
    <>
      <PageHero title={title} description="" />

      <ContentSection cream>
        <article className={styles.article}>
          {/* Back link */}
          <Link href="/movements" className={styles.backLink}>
            <ArrowLeft size={16} />
            {isHindi ? "सभी गतिविधियाँ" : "All Movements"}
          </Link>

          {/* Cover image */}
          {movement.coverImage && (
            <div className={styles.imageWrapper}>
              <img
                src={movement.coverImage}
                alt={movement.title}
                className={styles.coverImage}
              />
            </div>
          )}

          {/* Meta */}
          <div className={styles.meta}>
            <div className={styles.metaItem}>
              <Calendar size={16} />
              <span>{date}</span>
            </div>
            {movement.status === "PUBLISHED" && (
              <div className={styles.metaItem}>
                <Clock size={16} />
                <span>
                  {isHindi ? "प्रकाशित" : "Published"}{" "}
                  {new Date(movement.createdAt).toLocaleDateString()}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleShare}
              className={styles.shareButton}
            >
              <Share2 size={16} />
              {isHindi ? "शेयर करें" : "Share"}
            </button>
          </div>

          {/* Description */}
          {description && (
            <div className={styles.content}>
              <p className={styles.lead}>{description}</p>
            </div>
          )}

          {/* Updates timeline */}
          {Array.isArray(movement.updates) && movement.updates.length > 0 && (
            <div className={styles.updates}>
              <h2 className={styles.updatesTitle}>
                {isHindi ? "अपडेट" : "Updates"}
              </h2>
              <div className={styles.timeline}>
                {movement.updates.map((u, i) => {
                  const updateTitle = isHindi
                    ? u.titleHi || u.title || ""
                    : u.title || "";
                  const updateDesc = isHindi
                    ? u.descriptionHi || u.description || ""
                    : u.description || "";
                  const updateDate = u.date
                    ? isHindi
                      ? formatDate(u.date).hi
                      : formatDate(u.date).en
                    : "";

                  return (
                    <div key={i} className={styles.timelineItem}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineContent}>
                        {updateDate && (
                          <span className={styles.timelineDate}>
                            {updateDate}
                          </span>
                        )}
                        {updateTitle && (
                          <h3 className={styles.timelineHeading}>
                            {updateTitle}
                          </h3>
                        )}
                        {updateDesc && (
                          <p className={styles.timelineDesc}>{updateDesc}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom CTA */}
          <div className={styles.cta}>
            <p style={{ margin: 0, color: "#64748b" }}>
              {isHindi
                ? "इस अभियान में शामिल होना चाहते हैं?"
                : "Want to join this movement?"}
            </p>
            <Link href="/join-us" className={styles.ctaButton}>
              {isHindi ? "सदस्यता लें" : "Join Us"}
            </Link>
          </div>
        </article>
      </ContentSection>
    </>
  );
}