"use client";

import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { 
  CalendarCheck, 
  HeartHandshake, 
  Building2, 
  Users, 
  FileText,
  TrendingUp
} from "lucide-react";

export default function ImpactPage() {
  const { locale, t } = useLanguage();

  const uiText = {
    title: t("हमारा प्रभाव", "Our Impact"),
    desc: t("संगठन की गतिविधियों, सेवा पहलों और कार्यक्रमों की सत्यापित रिपोर्ट।", "Verified reports of the organization's activities, service initiatives, and programs."),
    sectionEyebrow: t("कार्य एवं सहभागिता", "WORK & PARTICIPATION"),
    sectionTitle: t("गतिविधियों की रिपोर्ट", "Activity Reports"),
    sectionDesc: t("नीचे वास्तविक कार्यक्रमों और सत्यापित आँकड़ों के आधार पर उपलब्धियाँ प्रकाशित करें।", "Publish achievements based on actual events and verified data below."),
    reportTitle: t("वार्षिक गतिविधि रिपोर्ट", "Annual Activity Report"),
    reportDesc: t("वार्षिक रिपोर्ट, कार्यक्रमों के परिणाम, वित्तीय विवरण और प्रमाणित दस्तावेज़ उपलब्ध होने पर यहाँ जोड़े जा सकते हैं।", "Annual reports, event outcomes, financial statements, and verified documents can be added here once available."),
    downloadBtn: t("रिपोर्ट डाउनलोड करें (PDF)", "Download Report (PDF)"),
  };

  // Data for the Stats Grid
  const stats = [
    {
      label: t("आयोजित कार्यक्रम", "Events Conducted"),
      value: "250+",
      icon: CalendarCheck,
      color: "var(--orange)",
      bg: "#fff0e9"
    },
    {
      label: t("सेवा पहल", "Service Initiatives"),
      value: "85+",
      icon: HeartHandshake,
      color: "#10b981",
      bg: "#ecfdf5"
    },
    {
      label: t("सक्रिय इकाइयाँ", "Active Units"),
      value: "120",
      icon: Building2,
      color: "var(--navy)",
      bg: "#eef2f6"
    },
    {
      label: t("सहभागी सदस्य", "Participating Members"),
      value: "10,000+",
      icon: Users,
      color: "#8b5cf6",
      bg: "#f5f3ff"
    }
  ];

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />
      
      {/* Stats Section */}
      <ContentSection cream>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          
          <div className="section-heading" style={{ textAlign: "center", marginBottom: "48px" }}>
            <div className="eyebrow">{uiText.sectionEyebrow}</div>
            <h2>{uiText.sectionTitle}</h2>
            <p style={{ maxWidth: "600px", margin: "12px auto 0" }}>{uiText.sectionDesc}</p>
          </div>

          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
            gap: "24px" 
          }}>
            {stats.map((stat, idx) => (
              <div 
                key={idx} 
                style={{
                  background: "#fff",
                  borderRadius: "16px",
                  padding: "32px 24px",
                  border: "1px solid var(--line)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  transition: "transform 0.2s ease"
                }}
              >
                <div style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: stat.bg,
                  color: stat.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "20px"
                }}>
                  <stat.icon size={32} strokeWidth={1.5} />
                </div>
                <strong style={{ 
                  fontSize: "36px", 
                  fontWeight: 800, 
                  color: "var(--navy)",
                  lineHeight: 1,
                  marginBottom: "8px"
                }}>
                  {stat.value}
                </strong>
                <span style={{ 
                  fontSize: "15px", 
                  fontWeight: 600, 
                  color: "#64748b" 
                }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </ContentSection>

      {/* Annual Report Section */}
      <ContentSection>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <article style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "40px",
            border: "1px solid var(--line)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            display: "flex",
            flexDirection: "column",
            gap: "20px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                background: "#f1f5f9",
                color: "var(--navy)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <FileText size={28} />
              </div>
              <h2 style={{ fontSize: "24px", fontWeight: 800, color: "var(--navy)", margin: 0 }}>
                {uiText.reportTitle}
              </h2>
            </div>
            
            <p style={{ fontSize: "16px", color: "#64748b", lineHeight: 1.7, margin: 0 }}>
              {uiText.reportDesc}
            </p>

            <div style={{ 
              marginTop: "16px", 
              paddingTop: "24px", 
              borderTop: "1px solid var(--line)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#10b981", fontSize: "14px", fontWeight: 600 }}>
                <TrendingUp size={18} /> 
                {t("2025 - 2026 रिपोर्ट उपलब्ध है", "2025 - 2026 Report is available")}
              </div>
              <button style={{
                background: "var(--orange)",
                color: "#fff",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                <FileText size={18} /> {uiText.downloadBtn}
              </button>
            </div>
          </article>
        </div>
      </ContentSection>
    </>
  );
}