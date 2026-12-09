"use client";

import { useMemo, useState } from "react";
import { Search, Users, MapPin, ShieldCheck, UserRound, X } from "lucide-react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { members } from "@/data/members";
import styles from "./Members.module.css";

export default function MembersPublicPage() {
  const { locale, t } = useLanguage();
  const isHindi = locale === "hi";
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");

  const filtered = useMemo(() => {
    const searchLower = q.trim().toLowerCase();
    return members.filter((m) => {
      const matchesSearch =
        !searchLower ||
        m.name.en.toLowerCase().includes(searchLower) ||
        m.name.hi.includes(q.trim()) ||
        m.role.en.toLowerCase().includes(searchLower) ||
        m.role.hi.includes(q.trim()) ||
        m.location.en.toLowerCase().includes(searchLower) ||
        m.location.hi.includes(q.trim());
      const matchesLevel = !level || m.level.en === level;
      return matchesSearch && matchesLevel;
    });
  }, [q, level]);

  return (
    <>
      <PageHero
        title={t("सदस्य एवं पदाधिकारी", "Members & Officers")}
        description={t(
          "संगठन के सत्यापित सार्वजनिक सदस्य एवं पदाधिकारी विवरण।",
          "Verified directory of public members and office bearers of the organization."
        )}
      />

      <ContentSection cream>
        <div className={styles.page}>
          
          {/* Filters */}
          <div className={styles.filterBar}>
            <div className={styles.searchWrapper}>
              <Search size={16} className={styles.searchIcon} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("नाम, पद या स्थान खोजें...", "Search name, role, location...")}
                className={styles.searchInput}
              />
              {q && (
                <button onClick={() => setQ("")} className={styles.clearBtn} aria-label="Clear">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className={styles.filterButtons}>
              {[
                { label: t("सभी", "All"), value: "" },
                { label: t("राष्ट्रीय", "National"), value: "National" },
                { label: t("राज्य", "State"), value: "State" },
                { label: t("जिला", "District"), value: "District" },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setLevel(item.value)}
                  className={`${styles.filterBtn} ${
                    level === item.value ? styles.filterBtnActive : ""
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className={styles.countRow}>
            <p>
              {t("दिखा रहे हैं", "Showing")} <strong>{filtered.length}</strong> / {members.length}{" "}
              {t("सदस्य", "members")}
            </p>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <Users size={28} className={styles.emptyIcon} />
              <p>{t("कोई सदस्य नहीं मिला।", "No members found.")}</p>
            </div>
          ) : (
            <div className={styles.membersGrid}>
              {filtered.map((member) => {
                const isNational = member.level.en === "National";
                const isState = member.level.en === "State";
                
                // Set badge color and text based on level
                const badgeColor = isNational ? "#ea580c" : isState ? "#d97706" : "#059669";
                const badgeBg = isNational ? "#fff7ed" : isState ? "#fffbeb" : "#ecfdf5";

                return (
                  <article key={member.id} className={styles.card}>
                    
                    {/* 1. Circular Photo */}
                    <div className={styles.avatarWrapper}>
                      <div className={styles.avatarCircle}>
                        {member.photoUrl && (
                          <img
                            src={member.photoUrl}
                            alt={isHindi ? member.name.hi : member.name.en}
                            className={styles.photo}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.parentElement?.classList.add(styles.fallback);
                            }}
                          />
                        )}
                        <UserRound size={36} className={styles.fallbackIcon} />
                      </div>
                    </div>

                    {/* 2. Pill Badge */}
                    <div className={styles.badgeWrapper}>
                      <span className={styles.levelBadge} style={{ color: badgeColor, background: badgeBg }}>
                        <ShieldCheck size={13} />
                        {isHindi ? member.level.hi : member.level.en} {t("पदाधिकारी", "Office Bearer")}
                      </span>
                    </div>

                    {/* 3. Name & Role */}
                    <div className={styles.info}>
                      <h3 className={styles.name}>
                        {isHindi ? member.name.hi : member.name.en}
                      </h3>
                      <p className={styles.role}>
                        {isHindi ? member.role.hi : member.role.en}
                      </p>
                      
                      {/* 4. Location */}
                      <div className={styles.location}>
                        <MapPin size={15} className={styles.locationIcon} />
                        <span>{isHindi ? member.location.hi : member.location.en}</span>
                      </div>
                    </div>

                  </article>
                );
              })}
            </div>
          )}
        </div>
      </ContentSection>
    </>
  );
}