"use client";

import { useState, useMemo, useEffect } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import styles from "./Gallery.module.css";

// ---------------------------------------------------------------------------
// Backend types
// ---------------------------------------------------------------------------
interface ApiGalleryItem {
  _id: string;
  title: string;
  titleHi?: string;
  category?: string;
  categoryHi?: string;
  description?: string;
  descriptionHi?: string;
  imageUrl?: string;
  aspectRatio?: "square" | "portrait" | "landscape";
  isPublished: boolean;
  createdAt: string;
}

interface DisplayGalleryItem {
  id: string;
  title: { en: string; hi: string };
  category: { en: string; hi: string };
  imageUrl: string;
  aspectRatio: "square" | "portrait" | "landscape";
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

function mapApiToDisplay(item: ApiGalleryItem): DisplayGalleryItem {
  return {
    id: item._id,
    title: {
      en: item.title || "",
      hi: item.titleHi || item.title || "",
    },
    category: {
      en: item.category || "General",
      hi: item.categoryHi || item.category || "सामान्य",
    },
    imageUrl: item.imageUrl || "",
    aspectRatio: item.aspectRatio || "square",
  };
}

export default function GalleryPage() {
  const { locale, t } = useLanguage();
  const [filter, setFilter] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Backend state
  const [galleryItems, setGalleryItems] = useState<DisplayGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uiText = {
    title: t("फोटो गैलरी", "Photo Gallery"),
    desc: t(
      "संगठन के कार्यक्रमों, सेवा गतिविधियों और सांस्कृतिक आयोजनों की झलकियाँ।",
      "Glimpses of the organization's events, service activities, and cultural programs."
    ),
    all: t("सभी", "All"),
    noResults: t("कोई तस्वीर नहीं मिली।", "No images found."),
    loading: t("लोड हो रहा है...", "Loading..."),
    loadError: t("गैलरी लोड नहीं हो सकी।", "Couldn't load gallery."),
  };

  // Fetch from backend
  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/gallery?limit=100`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && Array.isArray(payload.data)) {
          setGalleryItems(payload.data.map(mapApiToDisplay));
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

  const categories = useMemo(() => {
    const cats = new Set(
      galleryItems.map((item) => item.category.en).filter(Boolean)
    );
    return ["All", ...Array.from(cats)];
  }, [galleryItems]);

  const filteredItems = useMemo(() => {
    if (filter === "All") return galleryItems;
    return galleryItems.filter((item) => item.category.en === filter);
  }, [filter, galleryItems]);

  // Lightbox navigation
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % filteredItems.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex(
      (prev) => (prev! - 1 + filteredItems.length) % filteredItems.length
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight")
        setSelectedIndex((prev) => (prev! + 1) % filteredItems.length);
      if (e.key === "ArrowLeft")
        setSelectedIndex(
          (prev) => (prev! - 1 + filteredItems.length) % filteredItems.length
        );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, filteredItems.length]);

  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [selectedIndex]);

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />

      <ContentSection cream>
        <div className={styles.container}>
          {/* Loading state */}
          {loading && (
            <div
              style={{
                textAlign: "center",
                padding: 60,
                color: "#64748b",
                fontSize: 14,
              }}
            >
              {uiText.loading}
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div
              style={{
                textAlign: "center",
                padding: 60,
                color: "#dc2626",
                fontSize: 14,
              }}
            >
              {uiText.loadError} {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Filter Bar */}
              {categories.length > 1 && (
                <div className={styles.filterBar}>
                  {categories.map((cat) => {
                    const catItem = galleryItems.find(
                      (i) => i.category.en === cat
                    );
                    const label =
                      cat === "All"
                        ? uiText.all
                        : locale === "hi" && catItem
                        ? catItem.category.hi
                        : cat;

                    return (
                      <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`${styles.filterBtn} ${
                          filter === cat ? styles.active : ""
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Masonry Grid */}
              <div className={styles.masonryGrid}>
                {filteredItems.length === 0 ? (
                  <div className={styles.noResults}>{uiText.noResults}</div>
                ) : (
                  filteredItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={`${styles.galleryCard} ${
                        styles[item.aspectRatio || "square"]
                      }`}
                      onClick={() => setSelectedIndex(index)}
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title.en}
                          className={styles.image}
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className={styles.image}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "#f1f5f9",
                            color: "#94a3b8",
                            fontSize: 12,
                          }}
                        >
                          No image
                        </div>
                      )}

                      {/* Hover Overlay with Zoom Icon */}
                      <div className={styles.overlay}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                            width: "100%",
                          }}
                        >
                          <div>
                            <span className={styles.category}>
                              {locale === "hi"
                                ? item.category.hi
                                : item.category.en}
                            </span>
                            <h3>
                              {locale === "hi"
                                ? item.title.hi
                                : item.title.en}
                            </h3>
                          </div>
                          <ZoomIn
                            size={24}
                            color="white"
                            style={{ marginBottom: "8px" }}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </ContentSection>

      {/* LIGHTBOX MODAL */}
      {selectedIndex !== null && (
        <div
          className={styles.lightbox}
          onClick={() => setSelectedIndex(null)}
        >
          {/* Close Button */}
          <button
            className={styles.closeBtn}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex(null);
            }}
          >
            <X size={24} />
          </button>

          {/* Previous Button */}
          <button
            className={`${styles.navBtn} ${styles.prevBtn}`}
            onClick={handlePrev}
          >
            <ChevronLeft size={32} />
          </button>

          {/* Main Image Container */}
          <div
            className={styles.lightboxContent}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={filteredItems[selectedIndex].imageUrl}
              alt={filteredItems[selectedIndex].title.en}
              className={styles.lightboxImage}
            />
            <div className={styles.lightboxCaption}>
              <span className={styles.category}>
                {locale === "hi"
                  ? filteredItems[selectedIndex].category.hi
                  : filteredItems[selectedIndex].category.en}
              </span>
              <h3>
                {locale === "hi"
                  ? filteredItems[selectedIndex].title.hi
                  : filteredItems[selectedIndex].title.en}
              </h3>
            </div>
          </div>

          {/* Next Button */}
          <button
            className={`${styles.navBtn} ${styles.nextBtn}`}
            onClick={handleNext}
          >
            <ChevronRight size={32} />
          </button>
        </div>
      )}
    </>
  );
}