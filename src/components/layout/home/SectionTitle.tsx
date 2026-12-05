import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./SectionTitle.module.css";

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  link?: string;
}

export function SectionTitle({ eyebrow, title, subtitle, link }: SectionTitleProps) {
  const { tr } = useLanguage(); // Assuming you use this for the "View All" translation

  return (
    <div className={styles.header}>
      <div className={styles.textGroup}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {link && (
        <Link href={link} className={styles.viewAllBtn}>
          View All <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}