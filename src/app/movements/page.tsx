"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { MapPin, Calendar, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./Movements.module.css";

interface ApiMovement {
  _id: string;
  title: string;
  titleHi?: string;
  slug?: string;
  description?: string;
  coverImage?: string;
  startDate?: string;
  endDate?: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
}

interface DisplayMovement {
  id: string;
  slug: string;
  title: { en: string; hi: string };
  description: { en: string; hi: string };
  category: { en: string; hi: string };
  icon: string;
  imageUrl?: string;
  location: { en: string; hi: string };
  date: { en: string; hi: string };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

function deriveCategory(
  title: string,
  slug: string
): { en: string; hi: string } {
  const hay = `${title} ${slug}`.toLowerCase();
  if (hay.includes("awareness") || hay.includes("campaign")) {
    return { en: "Awareness", hi: "जागरूकता" };
  }
  if (
    hay.includes("seva") ||
    hay.includes("service") ||
    hay.includes("relief")
  ) {
    return { en: "Seva", hi: "सेवा" };
  }
  if (hay.includes("culture") || hay.includes("festival")) {
    return { en: "Culture", hi: "संस्कृति" };
  }
  if (hay.includes("environment") || hay.includes("plantation")) {
    return { en: "Environment", hi: "पर्यावरण" };
  }
  if (
    hay.includes("education") ||
    hay.includes("seminar") ||
    hay.includes("award")
  ) {
    return { en: "Education", hi: "शिक्षा" };
  }
  return { en: "General", hi: "सामान्य" };
}

function defaultIconFor(category: { en: string }): string {
  switch (category.en) {
    case "Awareness":
      return "📣";
    case "Seva":
      return "🤝";
    case "Culture":
      return "🚩";
    case "Environment":
      return "🌱";
    case "Education":
      return "📚";
    default:
      return "📌";
  }
}

function formatDateRange(
  start: string | undefined,
  end: string | undefined
): { en: string; hi: string } {
  const fmt = (d: Date) => ({
    en: new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d),
    hi: new Intl.DateTimeFormat("hi-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d),
  });

  const s = start ? new Date(start) : null;
  const e = end ? new Date(end) : null;

  if (!s && !e) return { en: "Ongoing", hi: "सतत" };
  if (s && !e) return fmt(s);
  if (!s && e) return fmt(e);
  const sf = fmt(s!);
  const ef = fmt(e!);
  return {
    en: `${sf.en} – ${ef.en}`,
    hi: `${sf.hi} – ${ef.hi}`,
  };
}

function mapApiToDisplay(m: ApiMovement): DisplayMovement {
  const category = deriveCategory(m.title || "", m.slug || "");
  const date = formatDateRange(m.startDate, m.endDate);
  return {
    id: m._id,
    slug: m.slug || m._id,
    title: {
      en: m.title || "",
      hi: m.titleHi || m.title || "",
    },
    description: {
      en: m.description || "",
      hi: m.description || "",
    },
    category,
    icon: defaultIconFor(category),
    imageUrl: m.coverImage,
    location: { en: "", hi: "" },
    date,
  };
}

export default function MovementsPage() {
  const { locale, t } = useLanguage();

  const [movements, setMovements] = useState<DisplayMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uiText = {
    title: t("आंदोलन एवं अभियान", "Movements & Campaigns"),
    desc: t(
      "संगठन द्वारा संचालित अधिकृत जन-जागरूकता, सामाजिक और सेवा गतिविधियाँ।",
      "Official public awareness, social, and service activities run by the organization."
    ),
    viewDetails: t("विवरण देखें", "View Details"),
    loading: t("लोड हो रहा है...", "Loading..."),
    error: t("गतिविधियाँ लोड नहीं हो सकीं।", "Couldn't load movements."),
    empty: t("कोई गतिविधि उपलब्ध नहीं है।", "No movements available."),
  };

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/movements?limit=50`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && Array.isArray(payload.data)) {
          setMovements(payload.data.map(mapApiToDisplay));
        } else {
          setError(payload?.message || "Invalid response");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Network error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />

      <ContentSection cream>
        <div className={styles.container}>
          {loading && (
            <p style={{ textAlign: "center", color: "#64748b", padding: 40 }}>
              {uiText.loading}
            </p>
          )}

          {error && !loading && (
            <p
              style={{
                textAlign: "center",
                color: "#dc2626",
                padding: 40,
              }}
            >
              {uiText.error} {error}
            </p>
          )}

          {!loading && !error && movements.length === 0 && (
            <p style={{ textAlign: "center", color: "#64748b", padding: 40 }}>
              {uiText.empty}
            </p>
          )}

          {!loading && !error && movements.length > 0 && (
            <div className={styles.grid}>
              {movements.map((item) => (
                <article key={item.id} className={styles.card}>
                  <div className={styles.imageWrapper}>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title.en}
                        className={styles.image}
                        loading="lazy"
                      />
                    ) : (
                      <div className={styles.gradientFallback}>
                        <span className={styles.icon}>{item.icon}</span>
                      </div>
                    )}

                    <span className={styles.badge}>
                      {locale === "hi"
                        ? item.category.hi
                        : item.category.en}
                    </span>
                  </div>

                  <div className={styles.content}>
                    <h3>
                      {locale === "hi" ? item.title.hi : item.title.en}
                    </h3>
                    <p>
                      {locale === "hi"
                        ? item.description.hi
                        : item.description.en}
                    </p>

                    <div className={styles.meta}>
                      {(item.location.en || item.location.hi) && (
                        <div className={styles.metaItem}>
                          <MapPin size={14} />
                          <span>
                            {locale === "hi"
                              ? item.location.hi
                              : item.location.en}
                          </span>
                        </div>
                      )}
                      <div className={styles.metaItem}>
                        <Calendar size={14} />
                        <span>
                          {locale === "hi" ? item.date.hi : item.date.en}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/movements/${item.slug}`}
                      className={styles.actionBtn}
                    >
                      {uiText.viewDetails} <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </ContentSection>
    </>
  );
}