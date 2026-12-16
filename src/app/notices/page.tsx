"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import {
  Calendar,
  ArrowRight,
  Download,
  Search,
  Globe,
  FileText,
} from "lucide-react";

type Language = "en" | "hi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

// Backend Notice shape
interface ApiNotice {
  _id: string;
  title: string;
  titleHi?: string;
  body?: string;
  bodyHi?: string;
  category?: string;
  attachmentUrl?: string;
  isPublished: boolean;
  publishAt?: string | null;
  createdAt: string;
}

// Display notice — one entry per notice, with both languages ready
interface DisplayNotice {
  id: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  categoryRaw: string;
  dateEn: string;
  dateHi: string;
  isNew: boolean;
  attachment?: string;
}

const NEW_THRESHOLD_DAYS = 7;

const translations = {
  en: {
    title: "Notices & Circulars",
    subtitle:
      "Official notices, circulars, and upcoming events of the organization.",
    all: "All",
    searchPlaceholder: "Search notices...",
    noResults: "No notices found matching your criteria.",
    clearFilters: "Clear Filters",
    readMore: "Read More",
    close: "Close",
    download: "Download",
    new: "NEW",
    attachmentUnavailable: "No attachment available",
    loading: "Loading notices...",
    error: "Couldn't load notices.",
    showing: (n: number) => `Showing ${n} notices`,
  },
  hi: {
    title: "सूचना एवं परिपत्र",
    subtitle:
      "संगठन की आधिकारिक सूचनाएं, परिपत्र और आगामी कार्यक्रमों की जानकारी।",
    all: "सभी",
    searchPlaceholder: "सूचना खोजें...",
    noResults: "आपकी खोज से मेल खाती कोई सूचना नहीं मिली।",
    clearFilters: "फ़िल्टर हटाएं",
    readMore: "विस्तार से पढ़ें",
    close: "बंद करें",
    download: "डाउनलोड",
    new: "नया",
    attachmentUnavailable: "कोई दस्तावेज़ उपलब्ध नहीं है",
    loading: "सूचनाएँ लोड हो रही हैं...",
    error: "सूचनाएँ लोड नहीं हो सकीं।",
    showing: (n: number) => `कुल ${n} सूचनाएं`,
  },
};

// Known categories — used to build the filter chip list.
// Both English and Hindi variants map to the same canonical ID.
const CATEGORY_ALIASES: Record<string, { en: string; hi: string }> = {
  Membership: { en: "Membership", hi: "सदस्यता" },
  सदस्यता: { en: "Membership", hi: "सदस्यता" },
  Events: { en: "Events", hi: "कार्यक्रम" },
  कार्यक्रम: { en: "Events", hi: "कार्यक्रम" },
  Organization: { en: "Organization", hi: "संगठन" },
  संगठन: { en: "Organization", hi: "संगठन" },
  Service: { en: "Service", hi: "सेवा" },
  सेवा: { en: "Service", hi: "सेवा" },
  Notice: { en: "Notice", hi: "सूचना" },
  सूचना: { en: "Notice", hi: "सूचना" },
  Circular: { en: "Circular", hi: "परिपत्र" },
  परिपत्र: { en: "Circular", hi: "परिपत्र" },
};

function getCategoryLabel(raw: string, lang: Language): string {
  const alias = CATEGORY_ALIASES[raw];
  if (alias) return lang === "hi" ? alias.hi : alias.en;
  return raw || "";
}

function formatDate(dateInput: string | undefined | null): { en: string; hi: string } {
  if (!dateInput) return { en: "", hi: "" };
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return { en: "", hi: "" };
  try {
    return {
      en: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(d),
      hi: new Intl.DateTimeFormat("hi-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(d),
    };
  } catch {
    return { en: d.toLocaleDateString(), hi: d.toLocaleDateString() };
  }
}

function mapApiToDisplay(n: ApiNotice): DisplayNotice {
  const created = n.publishAt || n.createdAt;
  const date = formatDate(created);
  const isNew = created
    ? Date.now() - new Date(created).getTime() < NEW_THRESHOLD_DAYS * 86400000
    : false;

  return {
    id: n._id,
    titleEn: n.title || "",
    titleHi: n.titleHi || n.title || "",
    bodyEn: n.body || "",
    bodyHi: n.bodyHi || n.body || "",
    categoryRaw: n.category || "",
    dateEn: date.en,
    dateHi: date.hi,
    isNew,
    attachment: n.attachmentUrl || undefined,
  };
}

export default function NoticesPage() {
  const [lang, setLang] = useState<Language>("hi");
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);

  const [notices, setNotices] = useState<DisplayNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentT = translations[lang];

  // Fetch notices from backend
  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/notices?limit=100`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && Array.isArray(payload.data)) {
          setNotices(payload.data.map(mapApiToDisplay));
        } else {
          setError(payload?.message || "Invalid response");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Build the category filter list dynamically from the notices
  const categories = useMemo(() => {
    const set = new Map<string, { raw: string; en: string; hi: string }>();
    for (const n of notices) {
      if (!n.categoryRaw) continue;
      const alias = CATEGORY_ALIASES[n.categoryRaw];
      const key = alias ? alias.en : n.categoryRaw;
      if (!set.has(key)) {
        set.set(key, {
          raw: n.categoryRaw,
          en: alias?.en ?? n.categoryRaw,
          hi: alias?.hi ?? n.categoryRaw,
        });
      }
    }
    return Array.from(set.values()).sort((a, b) => a.en.localeCompare(b.en));
  }, [notices]);

  // Filter notices
  const filteredNotices = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return notices.filter((notice) => {
      const canonicalCategory = CATEGORY_ALIASES[notice.categoryRaw]?.en ?? notice.categoryRaw;

      const matchesCategory =
        filter === "all" ||
        canonicalCategory === filter ||
        notice.categoryRaw === filter;

      const matchesSearch =
        !searchText ||
        notice.titleEn.toLowerCase().includes(searchText) ||
        notice.titleHi.toLowerCase().includes(searchText) ||
        notice.bodyEn.toLowerCase().includes(searchText) ||
        notice.bodyHi.toLowerCase().includes(searchText) ||
        notice.categoryRaw.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [filter, search, notices]);

  return (
    <>
      <PageHero title={currentT.title} description={currentT.subtitle} />

      <section style={{ background: "#f8fafc", padding: "60px 0", minHeight: "60vh" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px" }}>
          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px",
              marginBottom: "25px",
            }}
          >
            {/* Category Filters */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setFilter("all")}
                style={filterButtonStyle(filter === "all")}
              >
                {currentT.all}
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.en}
                  onClick={() => setFilter(cat.en)}
                  style={filterButtonStyle(filter === cat.en)}
                >
                  {lang === "hi" ? cat.hi : cat.en}
                </button>
              ))}
            </div>

            {/* Language & Search */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  background: "#fff",
                  color: "#0f172a",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Globe size={16} />
                {lang === "en" ? "हिंदी" : "English"}
              </button>

              <div style={{ position: "relative", width: "250px", maxWidth: "100%" }}>
                <Search
                  size={16}
                  style={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                  }}
                />
                <input
                  type="search"
                  placeholder={currentT.searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 16px 12px 40px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "14px",
                    outline: "none",
                    background: "#fff",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Loading / error / count */}
          {loading ? (
            <p style={{ color: "#64748b", fontSize: "14px", textAlign: "center", padding: "40px 0" }}>
              {currentT.loading}
            </p>
          ) : error ? (
            <p style={{ color: "#dc2626", fontSize: "14px", textAlign: "center", padding: "40px 0" }}>
              {currentT.error} {error}
            </p>
          ) : (
            <>
              <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px" }}>
                {currentT.showing(filteredNotices.length)}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {filteredNotices.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "60px 20px",
                      background: "#fff",
                      borderRadius: "16px",
                      border: "1px dashed #cbd5e1",
                      color: "#64748b",
                    }}
                  >
                    <Search size={36} />
                    <p>{currentT.noResults}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter("all");
                        setSearch("");
                      }}
                      style={filterButtonStyle(true)}
                    >
                      {currentT.clearFilters}
                    </button>
                  </div>
                ) : (
                  filteredNotices.map((notice) => {
                    const title = lang === "hi" ? notice.titleHi : notice.titleEn;
                    const body = lang === "hi" ? notice.bodyHi : notice.bodyEn;
                    const date = lang === "hi" ? notice.dateHi : notice.dateEn;

                    return (
                      <article
                        key={notice.id}
                        style={{
                          background: "#fff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "16px",
                          padding: "32px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "32px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ flex: 1, minWidth: "260px" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "12px",
                              marginBottom: "16px",
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                background: "#fff7ed",
                                color: "#ea580c",
                                padding: "6px 14px",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: 700,
                              }}
                            >
                              {getCategoryLabel(notice.categoryRaw, lang)}
                            </span>

                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "14px",
                                color: "#64748b",
                              }}
                            >
                              <Calendar size={15} />
                              {date}
                            </span>

                            {notice.isNew && (
                              <span
                                style={{
                                  background: "#dcfce7",
                                  color: "#166534",
                                  padding: "4px 10px",
                                  borderRadius: "20px",
                                  fontSize: "11px",
                                  fontWeight: 800,
                                }}
                              >
                                {currentT.new}
                              </span>
                            )}
                          </div>

                          <h3
                            style={{
                              fontSize: "22px",
                              fontWeight: 800,
                              color: "#0f172a",
                              margin: "0 0 12px",
                              lineHeight: 1.5,
                            }}
                          >
                            {title}
                          </h3>

                          <p
                            style={{
                              fontSize: "15px",
                              color: "#475569",
                              lineHeight: "1.8",
                              margin: 0,
                              whiteSpace: "pre-line",
                            }}
                          >
                            {body}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            minWidth: "160px",
                          }}
                        >
                          {notice.attachment ? (
                            <a
                              href={notice.attachment}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={actionButtonStyle(false)}
                            >
                              <Download size={16} />
                              {currentT.download}
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title={currentT.attachmentUnavailable}
                              style={{
                                ...actionButtonStyle(false),
                                opacity: 0.5,
                                cursor: "not-allowed",
                              }}
                            >
                              <FileText size={16} />
                              {currentT.download}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedNoticeId(
                                selectedNoticeId === notice.id ? null : notice.id
                              )
                            }
                            style={actionButtonStyle(true)}
                          >
                            {selectedNoticeId === notice.id
                              ? currentT.close
                              : currentT.readMore}
                            <ArrowRight size={16} />
                          </button>
                        </div>

                        {selectedNoticeId === notice.id && (
                          <div
                            style={{
                              width: "100%",
                              borderTop: "1px solid #e2e8f0",
                              paddingTop: "20px",
                            }}
                          >
                            <h4
                              style={{
                                color: "#0f172a",
                                fontSize: "16px",
                                marginBottom: "10px",
                              }}
                            >
                              {title}
                            </h4>
                            <p
                              style={{
                                color: "#475569",
                                lineHeight: 1.8,
                                fontSize: "15px",
                              }}
                            >
                              {body}
                            </p>
                            {notice.attachment && (
                              <a
                                href={notice.attachment}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  color: "#ea580c",
                                  fontWeight: 600,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  textDecoration: "none",
                                }}
                              >
                                <Download size={16} />
                                {currentT.download}
                              </a>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function filterButtonStyle(active: boolean) {
  return {
    padding: "10px 20px",
    borderRadius: "30px",
    fontSize: "14px",
    fontWeight: 600,
    border: "1px solid #e2e8f0",
    cursor: "pointer",
    transition: "all 0.2s",
    background: active ? "#ea580c" : "#ffffff",
    color: active ? "#ffffff" : "#475569",
    boxShadow: active ? "0 4px 12px rgba(234, 88, 12, 0.2)" : "none",
  } as const;
}

function actionButtonStyle(primary: boolean) {
  return {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    background: primary ? "#ea580c" : "#fdfaf6",
    border: primary ? "none" : "1px solid #e2e8f0",
    color: primary ? "#ffffff" : "#0f172a",
    padding: "12px 20px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    whiteSpace: "nowrap",
  } as const;
}