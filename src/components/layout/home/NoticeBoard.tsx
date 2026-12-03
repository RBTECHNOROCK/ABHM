"use client";

import Link from "next/link";
import { Bell, Download } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const demoNotices = [
  {
    titleHi: "राष्ट्रीय कार्यकारिणी की महत्वपूर्ण सूचना",
    titleEn: "Important Notice from National Executive",
    categoryHi: "सूचना",
    categoryEn: "Notice",
    dateHi: "23 नवम्बर 2026",
    dateEn: "23 Nov 2026",
  },
  {
    titleHi: "संगठन विस्तार एवं सदस्यता अभियान",
    titleEn: "Organization Expansion & Membership Drive",
    categoryHi: "परिपत्र",
    categoryEn: "Circular",
    dateHi: "18 नवम्बर 2026",
    dateEn: "18 Nov 2026",
  },
  {
    titleHi: "आगामी कार्यक्रम के संबंध में दिशा-निर्देश",
    titleEn: "Guidelines Regarding Upcoming Event",
    categoryHi: "कार्यक्रम",
    categoryEn: "Event",
    dateHi: "05 नवम्बर 2026",
    dateEn: "05 Nov 2026",
  },
];

export function NoticeBoard() {
  const { t, tr } = useLanguage();

  return (
    <div className="notice-board-panel">
      {/* Panel Header */}
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <Bell size={20} />
          <h3>{tr("updates.noticeBoard")}</h3>
        </div>
        <Link href="/notices" className="all-notices-btn">
          {tr("updates.allNotices")} →
        </Link>
      </div>

      {/* Notice List */}
      <div className="notice-list">
        {demoNotices.map((notice, idx) => (
          <div key={idx} className="notice-row">
            <div className="notice-icon">📄</div>
            <div className="notice-content">
              <h4>{t(notice.titleHi, notice.titleEn)}</h4>
              <span>{t(notice.categoryHi, notice.categoryEn)}</span>
            </div>
            <div className="notice-right">
              <span>{t(notice.dateHi, notice.dateEn)}</span>
              <Download size={16} />
            </div>
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <p className="demo-note">{tr("updates.demoNote")}</p>
    </div>
  );
}