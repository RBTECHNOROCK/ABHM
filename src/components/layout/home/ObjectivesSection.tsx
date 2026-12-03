"use client";

import { objectives } from "@/data/objectives";
import styles from "./ObjectivesSection.module.css";

export default function ObjectivesSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        
        {/* Header */}
        <div className={styles.heading}>
          <span className={styles.eyebrow}>हमारे उद्देश्य</span>
          <h2>संगठन के मुख्य उद्देश्य</h2>
          <p>धर्म, संस्कृति, शिक्षा, स्वास्थ्य, सेवा और राष्ट्र निर्माण के हमारे संकल्प।</p>
        </div>

        {/* Grid */}
        <div className={styles.grid}>
          {objectives.map((obj) => {
            const Icon = obj.icon;
            return (
              <article key={obj.id} className={styles.card}>
                <div className={styles.iconWrapper}>
                  <Icon size={28} className={styles.icon} />
                </div>
                <div className={styles.content}>
                  <h3>{obj.title}</h3>
                  <p>{obj.description}</p>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}