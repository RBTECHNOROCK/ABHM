"use client";

import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { movements } from "@/data/movements";
import { MapPin, Calendar, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./Movements.module.css";

export default function MovementsPage() {
  const { locale, t } = useLanguage();

  const uiText = {
    title: t("आंदोलन एवं अभियान", "Movements & Campaigns"),
    desc: t("संगठन द्वारा संचालित अधिकृत जन-जागरूकता, सामाजिक और सेवा गतिविधियाँ।", "Official public awareness, social, and service activities run by the organization."),
    viewDetails: t("विवरण देखें", "View Details"),
  };

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />
      
      <ContentSection cream>
        <div className={styles.container}>
          
          <div className={styles.grid}>
            {movements.map((item) => (
              <article key={item.id} className={styles.card}>
                
                {/* Image Banner or Gradient Fallback */}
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
                  
                  {/* Category Badge overlay */}
                  <span className={styles.badge}>
                    {locale === "hi" ? item.category.hi : item.category.en}
                  </span>
                </div>

                {/* Content */}
                <div className={styles.content}>
                  <h3>{locale === "hi" ? item.title.hi : item.title.en}</h3>
                  <p>{locale === "hi" ? item.description.hi : item.description.en}</p>
                  
                  {/* Meta Info */}
                  <div className={styles.meta}>
                    <div className={styles.metaItem}>
                      <MapPin size={14} /> 
                      <span>{locale === "hi" ? item.location.hi : item.location.en}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Calendar size={14} /> 
                      <span>{locale === "hi" ? item.date.hi : item.date.en}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button className={styles.actionBtn}>
                    {uiText.viewDetails} <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>

        </div>
      </ContentSection>
    </>
  );
}