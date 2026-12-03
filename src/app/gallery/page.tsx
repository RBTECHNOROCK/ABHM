"use client";

import { useState, useMemo, useEffect } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { galleryItems } from "@/data/gallery";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import styles from "./Gallery.module.css";

export default function GalleryPage() {
  const { locale, t } = useLanguage();
  const [filter, setFilter] = useState("All");
  
  // State for the Lightbox
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const uiText = {
    title: t("फोटो गैलरी", "Photo Gallery"),
    desc: t("संगठन के कार्यक्रमों, सेवा गतिविधियों और सांस्कृतिक आयोजनों की झलकियाँ।", "Glimpses of the organization's events, service activities, and cultural programs."),
    all: t("सभी", "All"),
    noResults: t("कोई तस्वीर नहीं मिली।", "No images found."),
  };

  const categories = useMemo(() => {
    const cats = new Set(galleryItems.map((item) => item.category.en));
    return ["All", ...Array.from(cats)];
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "All") return galleryItems;
    return galleryItems.filter((item) => item.category.en === filter);
  }, [filter]);

  // Lightbox Navigation Logic
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % filteredItems.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! - 1 + filteredItems.length) % filteredItems.length);
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") setSelectedIndex((prev) => (prev! + 1) % filteredItems.length);
      if (e.key === "ArrowLeft") setSelectedIndex((prev) => (prev! - 1 + filteredItems.length) % filteredItems.length);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, filteredItems.length]);

  // Prevent background scrolling when lightbox is open
  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => { document.body.style.overflow = "auto"; };
  }, [selectedIndex]);

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />
      
      <ContentSection cream>
        <div className={styles.container}>
          
          {/* Filter Bar */}
          <div className={styles.filterBar}>
            {categories.map((cat) => {
              const catItem = galleryItems.find((i) => i.category.en === cat);
              const label = cat === "All" ? uiText.all : (locale === "hi" && catItem ? catItem.category.hi : cat);
              
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`${styles.filterBtn} ${filter === cat ? styles.active : ""}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Masonry Grid */}
          <div className={styles.masonryGrid}>
            {filteredItems.length === 0 ? (
              <div className={styles.noResults}>{uiText.noResults}</div>
            ) : (
              filteredItems.map((item, index) => (
                <div 
                  key={item.id} 
                  className={`${styles.galleryCard} ${styles[item.aspectRatio || "square"]}`}
                  onClick={() => setSelectedIndex(index)}
                >
                  <img 
                    src={item.imageUrl} 
                    alt={item.title.en} 
                    className={styles.image} 
                    loading="lazy"
                  />
                  
                  {/* Hover Overlay with Zoom Icon */}
                  <div className={styles.overlay}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: "100%" }}>
                      <div>
                        <span className={styles.category}>
                          {locale === "hi" ? item.category.hi : item.category.en}
                        </span>
                        <h3>{locale === "hi" ? item.title.hi : item.title.en}</h3>
                      </div>
                      <ZoomIn size={24} color="white" style={{ marginBottom: "8px" }} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </ContentSection>

      {/* LIGHTBOX MODAL */}
      {selectedIndex !== null && (
        <div className={styles.lightbox} onClick={() => setSelectedIndex(null)}>
          
          {/* Close Button */}
          <button 
            className={styles.closeBtn} 
            onClick={(e) => { e.stopPropagation(); setSelectedIndex(null); }}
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
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <img 
              src={filteredItems[selectedIndex].imageUrl} 
              alt={filteredItems[selectedIndex].title.en} 
              className={styles.lightboxImage}
            />
            <div className={styles.lightboxCaption}>
              <span className={styles.category}>
                {locale === "hi" ? filteredItems[selectedIndex].category.hi : filteredItems[selectedIndex].category.en}
              </span>
              <h3>
                {locale === "hi" ? filteredItems[selectedIndex].title.hi : filteredItems[selectedIndex].title.en}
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