"use client";

import Link from "next/link";
import { Bell, Download, FileText } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const demoNotices = [
  {
    titleHi: "राष्ट्रीय कार्यकारिणी की महत्वपूर्ण सूचना",
    titleEn: "Important Notice from National Executive",
    categoryHi: "सूचना",
    categoryEn: "Notice",
    dateHi: "23 नवम्बर 2026",
    dateEn: "23 Nov 2026",
    isNew: true,
  },
  {
    titleHi: "संगठन विस्तार एवं सदस्यता अभियान",
    titleEn: "Organization Expansion & Membership Drive",
    categoryHi: "परिपत्र",
    categoryEn: "Circular",
    dateHi: "18 नवम्बर 2026",
    dateEn: "18 Nov 2026",
    isNew: false,
  },
  {
    titleHi: "आगामी कार्यक्रम के संबंध में दिशा-निर्देश",
    titleEn: "Guidelines Regarding Upcoming Event",
    categoryHi: "कार्यक्रम",
    categoryEn: "Event",
    dateHi: "05 नवम्बर 2026",
    dateEn: "05 Nov 2026",
    isNew: false,
  },
  {
    titleHi: "वार्षिक रिपोर्ट प्रस्तुति की तिथि",
    titleEn: "Date for Annual Report Presentation",
    categoryHi: "सूचना",
    categoryEn: "Notice",
    dateHi: "01 नवम्बर 2026",
    dateEn: "01 Nov 2026",
    isNew: false,
  },
];

export function NoticeBoard() {
  const { t, tr } = useLanguage();

  // Duplicate the array for a seamless infinite loop
  const scrollingNotices = [...demoNotices, ...demoNotices];

  return (
    <div style={{
      background: "#ffffff",
      borderRadius: "16px",
      border: "1px solid #e2e8f0",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      overflow: "hidden" // Ensures the border radius clips the scrolling content
    }}>
      
      {/* Panel Header (Static) */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 20px", background: "var(--navy, #102746)", color: "#fff",
        zIndex: 10
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Bell size={20} />
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
            {tr("updates.noticeBoard")}
          </h3>
        </div>
        <Link href="/notices" style={{ fontSize: "13px", color: "#fff", textDecoration: "none", fontWeight: 600 }}>
          {tr("updates.allNotices")} →
        </Link>
      </div>

      {/* The Auto-Scrolling Container */}
      <div style={{
        height: "280px", // Fixed height required for scroll
        overflow: "hidden", // Hides the items outside the box
        position: "relative",
        background: "#ffffff"
      }}>
        <div className="scroll-track">
          {scrollingNotices.map((notice, idx) => (
            <div key={idx} className="notice-item">
              <div style={{
                width: "40px", height: "40px", borderRadius: "10px",
                background: "#fff7ed", color: "var(--orange, #ea580c)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
              }}>
                <FileText size={18} />
              </div>
              
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{
                  margin: "0 0 4px", fontSize: "14px", fontWeight: 700,
                  color: "var(--navy, #102746)", display: "flex", alignItems: "center", gap: "8px"
                }}>
                  {t(notice.titleHi, notice.titleEn)}
                  {notice.isNew && (
                    <span style={{
                      background: "var(--orange, #ea580c)", color: "#fff",
                      fontSize: "9px", padding: "2px 6px", borderRadius: "4px",
                      fontWeight: 800, letterSpacing: "0.5px"
                    }}>NEW</span>
                  )}
                </h4>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {t(notice.categoryHi, notice.categoryEn)}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  {t(notice.dateHi, notice.dateEn)}
                </span>
                <Download size={16} color="#94a3b8" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer (Static) */}
      <div style={{ padding: "12px 20px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", marginTop: "auto" }}>
        <p style={{ margin: 0, fontSize: "11px", color: "#94a3b8" }}>
          {tr("updates.demoNote")}
        </p>
      </div>

      {/* The Scroll Animation */}
      <style jsx>{`
        .scroll-track {
          display: flex;
          flex-direction: column;
          /* 20s total duration, linear speed, infinite loop */
          animation: scrollUp 20s linear infinite;
        }

        /* Pause animation when user hovers over the list */
        .scroll-track:hover {
          animation-play-state: paused;
        }

        .notice-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          border-bottom: 1px solid #f1f5f9;
          background: #ffffff;
          transition: background 0.2s;
        }

        .notice-item:hover {
          background: #f8fafc;
        }

        @keyframes scrollUp {
          0% {
            transform: translateY(0);
          }
          100% {
            /* Because the list is duplicated, moving up by 50% creates a seamless loop */
            transform: translateY(-50%);
          }
        }
      `}</style>
    </div>
  );
}