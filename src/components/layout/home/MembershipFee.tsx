"use client";

import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./MembershipFee.module.css";

export function MembershipFee() {
  const { locale, tr } = useLanguage();
  const isHindi = locale === "hi";

  const ui = {
    eyebrow: isHindi ? "सदस्यता शुल्क" : "MEMBERSHIP FEES",
    title: isHindi ? "सदस्यता के प्रकार एवं शुल्क" : "Membership Types & Fees",
    desc: isHindi 
      ? "संगठन के उद्देश्यों को साकार करने के लिए अपनी सुविधानुसार सदस्यता चुनें और अभी जुड़ें।"
      : "Choose the membership tier that suits you best and join us today to help realize the organization's goals.",
    joinBtn: isHindi ? "सदस्यता लें" : "Join Now",
    popular: isHindi ? "सर्वाधिक लोकप्रिय" : "MOST POPULAR",
  };

  const plans = [
    {
      id: "general",
      titleHi: "सामान्य सदस्य",
      titleEn: "General Member",
      price: "101",
      descHi: "संगठन से जुड़ने और बुनियादी गतिविधियों में सहभागिता का अवसर।",
      descEn: "An opportunity to connect with the organization and participate in basic activities.",
      featuresHi: ["डिजिटल सदस्यता कार्ड", "संगठन की गतिविधियों की जानकारी", "वार्षिक रिपोर्ट प्राप्त करें"],
      featuresEn: ["Digital Membership Card", "Updates on organization activities", "Receive annual reports"],
      popular: false,
    },
    {
      id: "active",
      titleHi: "सक्रिय सदस्य",
      titleEn: "Active Member",
      price: "501",
      descHi: "सक्रिय भागीदारी, कार्यक्रमों में भाग लेने और स्थानीय नेतृत्व का अवसर।",
      descEn: "Active participation, opportunities to join events, and local leadership roles.",
      featuresHi: ["सभी सामान्य सुविधाएँ", "कार्यक्रमों में प्राथमिकता", "स्थानीय बैठकों में भागीदारी", "विशेष प्रशिक्षण सत्र"],
      featuresEn: ["All General benefits", "Priority in events", "Participate in local meetings", "Special training sessions"],
      popular: true,
    },
    {
      id: "life",
      titleHi: "आजीवन सदस्य",
      titleEn: "Life Member",
      price: "2100",
      descHi: "संगठन के प्रति दीर्घकालिक प्रतिबद्धता और निर्णय लेने की प्रक्रिया में भागीदारी।",
      descEn: "Long-term commitment to the organization and participation in decision-making processes.",
      featuresHi: ["सभी सक्रिय सुविधाएँ", "आजीवन सदस्यता (कोई नवीनीकरण नहीं)", "वार्षिक सम्मेलन में आमंत्रण", "संगठन के नेतृत्व में भागीदारी"],
      featuresEn: ["All Active benefits", "Lifetime membership (no renewal)", "Invitation to annual convention", "Participation in organization leadership"],
      popular: false,
    }
  ];

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.eyebrow}>{ui.eyebrow}</span>
          <h2 className={styles.title}>{ui.title}</h2>
          <p className={styles.subtitle}>{ui.desc}</p>
        </div>

        {/* Pricing Cards */}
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
                <span className={styles.currency}>₹</span>
                <span className={styles.price}>{plan.price}</span>
                <span className={styles.period}>/ {isHindi ? "सदस्यता" : "membership"}</span>
              </div>

              <ul className={styles.featureList}>
                {(isHindi ? plan.featuresHi : plan.featuresEn).map((feature, idx) => (
                  <li key={idx}>
                    <Check size={16} className={styles.checkIcon} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href="/join-us" className={styles.joinBtn}>
                {ui.joinBtn} <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}