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
];

export function NoticeBoard() {
  const { t, tr } = useLanguage();

  // Duplicate the list so the CSS animation can loop seamlessly
  const loopedNotices = [...demoNotices, ...demoNotices];

  return (
    <div className="notice-widget">
      {/* Header */}
      <div className="notice-widget-header">
        <div className="notice-widget-title">
          <Bell size={18} />
          <span>{tr("updates.noticeBoard")}</span>
        </div>
        <Link href="/notices" className="notice-widget-link">
          {tr("updates.allNotices")} →
        </Link>
      </div>

      {/* Scrolling viewport */}
      <div className="notice-widget-viewport">
        <div className="notice-widget-list">
          {loopedNotices.map((notice, idx) => (
            <div key={idx} className="notice-widget-row">

              <div className="notice-widget-icon">
                <FileText size={18} />
              </div>

              <div className="notice-widget-content">
                <h4 className="notice-widget-text">
                  {t(notice.titleHi, notice.titleEn)}
                  {notice.isNew && <span className="notice-widget-badge">NEW</span>}
                </h4>
                <span className="notice-widget-cat">
                  {t(notice.categoryHi, notice.categoryEn)}
                </span>
              </div>

              <div className="notice-widget-right">
                <span className="notice-widget-date">
                  {t(notice.dateHi, notice.dateEn)}
                </span>
                <button className="notice-widget-download" aria-label="Download">
                  <Download size={16} />
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="notice-widget-footer">
        {tr("updates.demoNote")}
      </div>

      {/* Scoped CSS (Will NOT affect the rest of your site) */}
      <style jsx>{`
        .notice-widget {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 8px 24px rgba(16, 39, 70, 0.06);
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: hidden;
        }

        .notice-widget-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: var(--navy, #102746);
          color: #ffffff;
        }

        .notice-widget-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 700;
        }

        .notice-widget-link {
          font-size: 13px;
          color: #ffd18c;
          text-decoration: none;
          font-weight: 600;
          transition: opacity 0.2s;
        }

        .notice-widget-link:hover {
          opacity: 0.8;
        }

        /* NEW: fixed-height viewport that clips the scrolling list */
        .notice-widget-viewport {
          height: 280px; /* adjust to taste, or set via a prop */
          overflow: hidden;
          position: relative;
        }

        .notice-widget-list {
          display: flex;
          flex-direction: column;
          animation: notice-auto-scroll 18s linear infinite;
        }

        /* Pause the scroll so users can read/click */
        .notice-widget-viewport:hover .notice-widget-list {
          animation-play-state: paused;
        }

        @keyframes notice-auto-scroll {
          0% {
            transform: translateY(0);
          }
          100% {
            /* Scrolls exactly one full set of (non-duplicated) notices */
            transform: translateY(-50%);
          }
        }

        .notice-widget-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px 20px;
          border-bottom: 1px solid #f1f5f9;
          transition: background 0.2s;
        }

        .notice-widget-row:hover {
          background: #f8fafc;
        }

        .notice-widget-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #fff7ed;
          color: var(--orange, #ea580c);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notice-widget-content {
          flex: 1;
          min-width: 0;
        }

        .notice-widget-text {
          margin: 0 0 4px;
          font-size: 14px;
          font-weight: 700;
          color: var(--navy, #102746);
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .notice-widget-badge {
          background: var(--orange, #ea580c);
          color: #ffffff;
          font-size: 9px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 800;
          letter-spacing: 0.5px;
          flex-shrink: 0;
        }

        .notice-widget-cat {
          font-size: 12px;
          color: #64748b;
        }

        .notice-widget-right {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .notice-widget-date {
          font-size: 12px;
          color: #94a3b8;
        }

        .notice-widget-download {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }

        .notice-widget-download:hover {
          background: var(--orange, #ea580c);
          color: #ffffff;
          border-color: var(--orange, #ea580c);
        }

        .notice-widget-footer {
          padding: 12px 20px;
          font-size: 11px;
          color: #94a3b8;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          margin-top: auto;
        }
      `}</style>
    </div>
  );
}