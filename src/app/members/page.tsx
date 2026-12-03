"use client";

import { useMemo, useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { members } from "@/data/members";
import { Search, MapPin, Shield, User } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./Members.module.css";

export default function MembersPage() {
  const { locale, t } = useLanguage(); 
  const [level, setLevel] = useState("All");
  const [q, setQ] = useState("");

  const uiText = {
    title: t("सदस्य एवं पदाधिकारी", "Members & Officers"),
    desc: t("संगठन के सत्यापित सार्वजनिक सदस्य एवं पदाधिकारी विवरण।", "Verified directory of public members and office bearers."),
    searchPlaceholder: t("नाम या स्थान खोजें...", "Search by name or location..."),
    all: t("सभी स्तर", "All Levels"),
    national: t("राष्ट्रीय", "National"),
    state: t("राज्य", "State"),
    district: t("जिला", "District"),
    block: t("ब्लॉक", "Block"),
    noResults: t("आपकी खोज से मेल खाता कोई सदस्य नहीं मिला।", "No members found matching your criteria."),
    note: t("नोट: वास्तविक नाम, फोटो, पद और संपर्क विवरण अधिकृत पुष्टि के बाद ही प्रकाशित करें।", "Note: Actual details should only be published after official verification."),
  };

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const matchesLevel = level === "All" || m.level.en === level;
      const searchLower = q.toLowerCase();
      const matchesSearch = 
        m.name.en.toLowerCase().includes(searchLower) || 
        m.name.hi.includes(searchLower) ||
        m.location.en.toLowerCase().includes(searchLower) ||
        m.location.hi.includes(searchLower);
      return matchesLevel && matchesSearch;
    });
  }, [level, q]);

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />
      
      <ContentSection cream>
        <div className={styles.container}>
          
          <div className={styles.toolbar}>
            <div className={styles.filters}>
              {[
                { id: "All", label: uiText.all },
                { id: "National", label: uiText.national },
                { id: "State", label: uiText.state },
                { id: "District", label: uiText.district },
                { id: "Block", label: uiText.block },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setLevel(lvl.id)}
                  className={`${styles.filterBtn} ${level === lvl.id ? styles.active : ""}`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className={styles.actions}>
              <div className={styles.searchWrapper}>
                <Search size={16} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder={uiText.searchPlaceholder}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
            </div>
          </div>

          <div className={styles.grid}>
            {filtered.length === 0 ? (
              <div className={styles.noResults}>
                {uiText.noResults}
              </div>
            ) : (
              filtered.map((member) => (
                <article key={member.id} className={styles.memberCard}>
                  
                  {/* Profile Image Container */}
                  <div className={styles.avatarWrapper}>
                    {member.photoUrl ? (
                      <img 
                        src={member.photoUrl} 
                        alt={member.name.en}
                        className={styles.avatarImg}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.parentElement?.classList.add(styles.fallback);
                        }}
                      />
                    ) : (
                      <User size={36} strokeWidth={1.5} />
                    )}
                  </div>
                  
                  <div className={styles.memberInfo}>
                    <h3>{locale === "hi" ? member.name.hi : member.name.en}</h3>
                    
                    <div className={styles.role}>
                      <Shield size={14} /> 
                      <span>{locale === "hi" ? member.role.hi : member.role.en}</span>
                    </div>
                    <div className={styles.location}>
                      <MapPin size={14} /> 
                      <span>{locale === "hi" ? member.location.hi : member.location.en}</span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <p className={styles.note}>
            {uiText.note}
          </p>
        </div>
      </ContentSection>
    </>
  );
}