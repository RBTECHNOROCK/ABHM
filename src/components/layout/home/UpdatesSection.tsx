"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bell, Download, FileText, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";

interface ApiNotice {
  _id: string;
  title: string;
  titleHi?: string;
  category?: string;
  attachmentUrl?: string;
  createdAt: string;
  publishAt?: string | null;
}

interface DisplayNotice {
  id: string;
  titleHi: string;
  titleEn: string;
  category: string;
  dateEn: string;
  dateHi: string;
  attachment?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

// Fallback when backend has no published notices
const fallbackNotices: DisplayNotice[] = [
  {
    id: "f1",
    titleHi: "राष्ट्रीय कार्यकारिणी की महत्वपूर्ण सूचना",
    titleEn: "Important Notice from National Executive",
    category: "सूचना",
    dateHi: "23 नवम्बर 2026",
    dateEn: "23 Nov 2026",
  },
  {
    id: "f2",
    titleHi: "संगठन विस्तार एवं सदस्यता अभियान",
    titleEn: "Organization Expansion & Membership Drive",
    category: "परिपत्र",
    dateHi: "18 नवम्बर 2026",
    dateEn: "18 Nov 2026",
  },
  {
    id: "f3",
    titleHi: "आगामी कार्यक्रम के संबंध में दिशा-निर्देश",
    titleEn: "Guidelines Regarding Upcoming Event",
    category: "कार्यक्रम",
    dateHi: "05 नवम्बर 2026",
    dateEn: "05 Nov 2026",
  },
];

function formatDate(dateInput: string | undefined | null): { en: string; hi: string } {
  if (!dateInput) return { en: "", hi: "" };
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return { en: "", hi: "" };
  try {
    return {
      en: new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(d),
      hi: new Intl.DateTimeFormat("hi-IN", { day: "2-digit", month: "long", year: "numeric" }).format(d),
    };
  } catch {
    return { en: d.toLocaleDateString(), hi: d.toLocaleDateString() };
  }
}

function mapApiToDisplay(n: ApiNotice): DisplayNotice {
  const date = formatDate(n.publishAt || n.createdAt);
  return {
    id: n._id,
    titleEn: n.title || "",
    titleHi: n.titleHi || n.title || "",
    category: n.category || "",
    dateEn: date.en,
    dateHi: date.hi,
    attachment: n.attachmentUrl || undefined,
  };
}

export function UpdatesSection() {
  const { tr, locale } = useLanguage();
  const isHindi = locale === "hi";

  const [notices, setNotices] = useState<DisplayNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/notices?limit=3`, { credentials: "include", cache: "no-store" })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && Array.isArray(payload.data) && payload.data.length > 0) {
          setNotices(payload.data.map(mapApiToDisplay));
          setUsingFallback(false);
        } else {
          setNotices(fallbackNotices);
          setUsingFallback(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotices(fallbackNotices);
        setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="updates-section section-pad">
      <div className="container updates-grid">
        <div className="notice-panel">
          <div className="panel-heading">
            <h2>
              <Bell size={19} /> {tr("updates.noticeBoard")}
            </h2>
            <Link href="/notices">
              {tr("updates.allNotices")} <ArrowRight size={14} />
            </Link>
          </div>

          <div className="notice-list">
            {loading ? (
              <p className="demo-note" style={{ padding: 12 }}>
                {isHindi ? "लोड हो रहा है..." : "Loading..."}
              </p>
            ) : (
              notices.map((notice) => (
                <Link href="/notices" className="notice-row" key={notice.id}>
                  <span className="pdf-icon">
                    <FileText size={18} />
                  </span>
                  <span className="notice-text">
                    <strong>{isHindi ? notice.titleHi : notice.titleEn}</strong>
                    <small>{notice.category}</small>
                  </span>
                  <time>{isHindi ? notice.dateHi : notice.dateEn}</time>
                  {notice.attachment ? (
                    <a
                      href={notice.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="download-icon"
                      aria-label="Download attachment"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Download size={16} />
                    </a>
                  ) : (
                    <Download className="download-icon" size={16} style={{ opacity: 0.4 }} />
                  )}
                </Link>
              ))
            )}
          </div>

          <p className="demo-note">
            {usingFallback ? tr("updates.demoNote") : tr("updates.allNotices")}
          </p>
        </div>

        <div className="donation-panel">
          <div className="panel-heading">
            <h2>
              <Heart size={19} /> {tr("updates.support")}
            </h2>
          </div>
          <div className="donation-content">
            <div className="qr-image-wrap">
              <Image
                src="/images/QR Code_Croped.jpeg"
                alt="Donation QR Code"
                width={180}
                height={180}
                className="qr-image"
              />
              <small>{tr("updates.qrPlaceholder")}</small>
            </div>

            <div className="donation-copy">
              <span className="donation-leaf">✦</span>
              <h3>
                {tr("updates.service")}
                <br />
                {tr("updates.strength")}
              </h3>
              <p>{tr("updates.donationDesc")}</p>
              <Link className="btn btn-orange btn-small" href="/donation">
                {tr("updates.contributionDetails")} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <p className="demo-note">{tr("updates.paymentNote")}</p>
        </div>
      </div>
    </section>
  );
}