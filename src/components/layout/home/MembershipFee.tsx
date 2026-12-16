"use client";

import { useEffect, useState } from "react";
import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./MembershipFee.module.css";

// Match the backend MembershipPlan shape
interface ApiPlan {
  _id: string;
  name: string;
  slug: string;
  amount: number;
  currency: string;
  description?: string;
  benefits?: string[];
  validityDays: number | null;
  isActive: boolean;
}

// Shape the component renders
interface DisplayPlan {
  id: string;
  titleHi: string;
  titleEn: string;
  price: string;
  currencySymbol: string;
  descHi: string;
  descEn: string;
  featuresHi: string[];
  featuresEn: string[];
  validityDays: number | null;
  popular: boolean;
}

// Optional: per-plan Hindi overrides. Backend has no Hindi fields,
// so these are keyed by slug and merged in.
const HINDI_OVERRIDES: Record<
  string,
  { titleHi: string; descHi: string; featuresHi: string[] }
> = {
  "general-membership": {
    titleHi: "सामान्य सदस्य",
    descHi: "संगठन से जुड़ने और बुनियादी गतिविधियों में सहभागिता का अवसर।",
    featuresHi: [
      "डिजिटल सदस्यता कार्ड",
      "संगठन की गतिविधियों की जानकारी",
      "वार्षिक रिपोर्ट प्राप्त करें",
    ],
  },
  "active-membership": {
    titleHi: "सक्रिय सदस्य",
    descHi: "सक्रिय भागीदारी, कार्यक्रमों में भाग लेने और स्थानीय नेतृत्व का अवसर।",
    featuresHi: [
      "सभी सामान्य सुविधाएँ",
      "कार्यक्रमों में प्राथमिकता",
      "स्थानीय बैठकों में भागीदारी",
      "विशेष प्रशिक्षण सत्र",
    ],
  },
  "lifetime-membership": {
    titleHi: "आजीवन सदस्य",
    descHi: "संगठन के प्रति दीर्घकालिक प्रतिबद्धता और निर्णय लेने की प्रक्रिया में भागीदारी।",
    featuresHi: [
      "सभी सक्रिय सुविधाएँ",
      "आजीवन सदस्यता (कोई नवीनीकरण नहीं)",
      "वार्षिक सम्मेलन में आमंत्रण",
      "संगठन के नेतृत्व में भागीदारी",
    ],
  },
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

// FIX: missing opening quote on the fallback URL
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

export function MembershipFee() {
  const { locale } = useLanguage();
  const isHindi = locale === "hi";

  const [plans, setPlans] = useState<DisplayPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ui = {
    eyebrow: isHindi ? "सदस्यता शुल्क" : "MEMBERSHIP FEES",
    title: isHindi ? "सदस्यता के प्रकार एवं शुल्क" : "Membership Types & Fees",
    desc: isHindi
      ? "संगठन के उद्देश्यों को साकार करने के लिए अपनी सुविधानुसार सदस्यता चुनें और अभी जुड़ें।"
      : "Choose the membership tier that suits you best and join us today to help realize the organization's goals.",
    joinBtn: isHindi ? "सदस्यता लें" : "Join Now",
    popular: isHindi ? "सर्वाधिक लोकप्रिय" : "MOST POPULAR",
    loading: isHindi ? "योजनाएँ लोड हो रही हैं..." : "Loading plans...",
    error: isHindi ? "योजनाएँ लोड नहीं हो सकीं" : "Couldn't load plans",
    noPlans: isHindi ? "कोई सक्रिय योजना उपलब्ध नहीं" : "No active plans available",
    validityLifetime: isHindi ? "आजीवन" : "Lifetime",
    validityYear: isHindi ? "वर्ष" : "year",
    validityYears: isHindi ? "वर्ष" : "years",
    validityDays: isHindi ? "दिन" : "days",
  };

  // FIX: now actually used to render the validity period on each card
  const formatValidity = (days: number | null): string => {
    if (!days || days <= 0) return ui.validityLifetime;
    if (days % 365 === 0) {
      const years = days / 365;
      return `${years} ${years === 1 ? ui.validityYear : ui.validityYears}`;
    }
    return `${days} ${ui.validityDays}`;
  };

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/membership-plans`, { credentials: "include", cache: "no-store" })
      .then((res) => {
        // FIX: surface HTTP errors cleanly instead of a JSON parse failure
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((payload) => {
        if (!active) return;
        if (!payload?.success || !Array.isArray(payload.data)) {
          throw new Error(payload?.message || "Invalid response");
        }

        // FIX: drop inactive plans, then compute the "popular" middle card
        const activePlans: ApiPlan[] = payload.data.filter(
          (p: ApiPlan) => p.isActive !== false
        );
        const popularIndex =
          activePlans.length >= 2 ? Math.floor(activePlans.length / 2) : -1;

        const mapped: DisplayPlan[] = activePlans.map((p: ApiPlan, idx: number) => {
          const hindi = HINDI_OVERRIDES[p.slug];
          return {
            id: p.slug,
            titleEn: p.name,
            titleHi: hindi?.titleHi ?? p.name,
            // FIX: Indian number formatting + respect API currency
            price: Number(p.amount).toLocaleString("en-IN"),
            currencySymbol: CURRENCY_SYMBOLS[p.currency] ?? p.currency ?? "₹",
            descEn: p.description ?? "",
            descHi: hindi?.descHi ?? p.description ?? "",
            featuresEn: p.benefits ?? [],
            featuresHi: hindi?.featuresHi ?? p.benefits ?? [],
            validityDays: p.validityDays,
            popular: idx === popularIndex,
          };
        });

        setPlans(mapped);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        // FIX: narrow `unknown` before reading `.message`
        setError(err instanceof Error ? err.message : "Failed to load plans");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>{ui.eyebrow}</span>
          <h2 className={styles.title}>{ui.title}</h2>
          <p className={styles.subtitle}>{ui.desc}</p>
        </div>

        {loading && (
          <p className={styles.subtitle} style={{ textAlign: "center" }}>
            {ui.loading}
          </p>
        )}

        {error && !loading && (
          <p className={styles.subtitle} style={{ textAlign: "center", color: "#dc2626" }}>
            {ui.error}: {error}
          </p>
        )}

        {!loading && !error && plans.length === 0 && (
          <p className={styles.subtitle} style={{ textAlign: "center" }}>
            {ui.noPlans}
          </p>
        )}

        {!loading && !error && plans.length > 0 && (
          <div className={styles.grid}>
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`${styles.card} ${plan.popular ? styles.popularCard : ""}`}
              >
                {plan.popular && (
                  <div className={styles.popularBadge}>
                    <ShieldCheck size={14} />
                    {ui.popular}
                  </div>
                )}

                <h3 className={styles.planTitle}>
                  {isHindi ? plan.titleHi : plan.titleEn}
                </h3>

                <p className={styles.planDesc}>
                  {isHindi ? plan.descHi : plan.descEn}
                </p>

                <div className={styles.priceBox}>
                  <span className={styles.currency}>{plan.currencySymbol}</span>
                  <span className={styles.price}>{plan.price}</span>
                  <span className={styles.period}>
                    / {formatValidity(plan.validityDays)}
                  </span>
                </div>

                <ul className={styles.featureList}>
                  {(isHindi ? plan.featuresHi : plan.featuresEn).map((feature, idx) => (
                    <li key={idx}>
                      <Check size={16} className={styles.checkIcon} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link href={`/join-us?plan=${plan.id}`} className={styles.joinBtn}>
                  {ui.joinBtn} <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}