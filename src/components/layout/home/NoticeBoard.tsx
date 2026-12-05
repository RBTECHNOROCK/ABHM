
"use client";

import Link from "next/link";
import { Bell, Download, FileText } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

interface Notice {
  id: number;
  titleHi: string;
  titleEn: string;
  categoryHi: string;
  categoryEn: string;
  dateHi: string;
  dateEn: string;
  isNew: boolean;
  attachment?: string;
}

const demoNotices: Notice[] = [
  {
    id: 1,
    titleHi: "राष्ट्रीय कार्यकारिणी की महत्वपूर्ण सूचना",
    titleEn: "Important Notice from National Executive",
    categoryHi: "सूचना",
    categoryEn: "Notice",
    dateHi: "23 नवम्बर 2026",
    dateEn: "23 Nov 2026",
    isNew: true,
  },
  {
    id: 2,
    titleHi: "संगठन विस्तार एवं सदस्यता अभियान",
    titleEn: "Organization Expansion & Membership Drive",
    categoryHi: "परिपत्र",
    categoryEn: "Circular",
    dateHi: "18 नवम्बर 2026",
    dateEn: "18 Nov 2026",
    isNew: false,
  },
  {
    id: 3,
    titleHi: "आगामी कार्यक्रम के संबंध में दिशा-निर्देश",
    titleEn: "Guidelines Regarding Upcoming Event",
    categoryHi: "कार्यक्रम",
    categoryEn: "Event",
    dateHi: "05 नवम्बर 2026",
    dateEn: "05 Nov 2026",
    isNew: false,
  },
  {
    id: 4,
    titleHi: "वार्षिक रिपोर्ट प्रस्तुति की तिथि",
    titleEn: "Date for Annual Report Presentation",
    categoryHi: "सूचना",
    categoryEn: "Notice",
    dateHi: "01 नवम्बर 2026",
    dateEn: "01 Nov 2026",
    isNew: false,
  },
  {
    id: 5,
    titleHi: "स्वयंसेवक प्रशिक्षण शिविर",
    titleEn: "Volunteer Training Camp",
    categoryHi: "कार्यक्रम",
    categoryEn: "Event",
    dateHi: "28 अक्टूबर 2026",
    dateEn: "28 Oct 2026",
    isNew: false,
  },
];

export function NoticeBoard() {
  const { t, tr } = useLanguage();

  // Render each notice row.
  const renderNotice = (
    notice: Notice,
    duplicate = false
  ) => (
    <div className="nw-row" key={`${duplicate ? "duplicate-" : ""}${notice.id}`}>
      <div className="nw-icon">
        <FileText size={19} />
      </div>

      <div className="nw-content">
        <h4 className="nw-text">
          {t(notice.titleHi, notice.titleEn)}

          {notice.isNew && (
            <span className="nw-badge">NEW</span>
          )}
        </h4>

        <span className="nw-cat">
          {t(notice.categoryHi, notice.categoryEn)}
        </span>
      </div>

      <div className="nw-right">
        <span className="nw-date">
          {t(notice.dateHi, notice.dateEn)}
        </span>

        {notice.attachment ? (
          <a
            href={notice.attachment}
            target="_blank"
            rel="noopener noreferrer"
            className="nw-download"
            aria-label={`Download ${notice.titleEn}`}
            tabIndex={duplicate ? -1 : undefined}
          >
            <Download size={16} />
          </a>
        ) : (
          <span
            className="nw-download nw-download-disabled"
            title="No attachment available"
            aria-label="No attachment available"
          >
            <Download size={16} />
          </span>
        )}
      </div>
    </div>
  );

  return (
    <section className="nw-container">
      {/* HEADER */}
      <div className="nw-header">
        <div className="nw-title">
          <Bell size={19} />
          <h3>{tr("updates.noticeBoard")}</h3>
        </div>

        <Link href="/notices" className="nw-link">
          {tr("updates.allNotices")} →
        </Link>
      </div>

      {/* AUTO SCROLL VIEWPORT */}
      <div className="nw-viewport">
        <div className="nw-track">
          {/* ORIGINAL NOTICES */}
          <div className="nw-group">
            {demoNotices.map((notice) =>
              renderNotice(notice)
            )}
          </div>

          {/* DUPLICATE NOTICES FOR INFINITE LOOP */}
          <div className="nw-group" aria-hidden="true">
            {demoNotices.map((notice) =>
              renderNotice(notice, true)
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="nw-footer">
        {tr("updates.demoNote")}
      </div>

      {/* STYLES */}
      <style jsx>{`
        /* MAIN CONTAINER */
        .nw-container {
          width: 100%;
          height: 100%;
          min-height: 360px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          box-shadow: 0 8px 24px rgba(16, 39, 70, 0.06);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* HEADER */
        .nw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: var(--navy, #102746);
          color: #ffffff;
          flex-shrink: 0;
          z-index: 2;
        }

        .nw-title {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .nw-title h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .nw-link {
          font-size: 13px;
          color: #ffd18c;
          text-decoration: none;
          font-weight: 600;
          white-space: nowrap;
        }

        .nw-link:hover {
          opacity: 0.8;
        }

        /* SCROLL VIEWPORT */
        .nw-viewport {
          height: 280px;
          min-height: 280px;
          overflow: hidden;
          position: relative;
          background: #ffffff;
        }

        /* ANIMATED TRACK */
        .nw-track {
          display: flex;
          flex-direction: column;
          width: 100%;
          animation: nw-scroll 18s linear infinite;
          will-change: transform;
        }

        /* ORIGINAL AND DUPLICATE GROUP */
        .nw-group {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          width: 100%;
        }

        /* PAUSE WHEN MOUSE HOVERS */
        .nw-viewport:hover .nw-track {
          animation-play-state: paused;
        }

        /* SEAMLESS INFINITE SCROLL */
        @keyframes nw-scroll {
          0% {
            transform: translate3d(0, 0, 0);
          }

          100% {
            transform: translate3d(0, -50%, 0);
          }
        }

        /* NOTICE ROW */
        .nw-row {
          box-sizing: border-box;
          flex: 0 0 76px;
          height: 76px;
          min-height: 76px;
          width: 100%;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 20px;
          border-bottom: 1px solid #f1f5f9;
          background: #ffffff;
          transition: background 0.2s;
        }

        .nw-row:hover {
          background: #f8fafc;
        }

        /* NOTICE ICON */
        .nw-icon {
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

        /* NOTICE CONTENT */
        .nw-content {
          flex: 1;
          min-width: 0;
        }

        .nw-text {
          margin: 0 0 5px;
          font-size: 14px;
          line-height: 1.4;
          font-weight: 700;
          color: var(--navy, #102746);
          display: flex;
          align-items: center;
          gap: 7px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        /* NEW BADGE */
        .nw-badge {
          background: var(--orange, #ea580c);
          color: #ffffff;
          font-size: 9px;
          padding: 3px 6px;
          border-radius: 4px;
          font-weight: 800;
          letter-spacing: 0.5px;
          flex-shrink: 0;
        }

        .nw-cat {
          font-size: 12px;
          color: #64748b;
        }

        /* RIGHT CONTENT */
        .nw-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .nw-date {
          font-size: 12px;
          color: #94a3b8;
          white-space: nowrap;
        }

        /* DOWNLOAD BUTTON */
        .nw-download {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .nw-download:not(.nw-download-disabled):hover {
          background: var(--orange, #ea580c);
          color: #ffffff;
          border-color: var(--orange, #ea580c);
        }

        .nw-download-disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* FOOTER */
        .nw-footer {
          padding: 12px 20px;
          font-size: 11px;
          line-height: 1.5;
          color: #94a3b8;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          margin-top: auto;
        }

        /* TABLET */
        @media (max-width: 768px) {
          .nw-viewport {
            height: 260px;
            min-height: 260px;
          }

          .nw-row {
            padding: 12px 14px;
            gap: 10px;
          }
        }

        /* MOBILE */
        @media (max-width: 600px) {
          .nw-header {
            padding: 14px;
          }

          .nw-title h3 {
            font-size: 14px;
          }

          .nw-link {
            font-size: 11px;
          }

          .nw-text {
            font-size: 12px;
          }

          .nw-date {
            display: none;
          }

          .nw-footer {
            padding: 10px 14px;
          }
        }

        /* ACCESSIBILITY */
        @media (prefers-reduced-motion: reduce) {
          .nw-track {
            animation-duration: 36s;
          }
        }
      `}</style>
    </section>
  );
}
