
"use client";

import { useMemo, useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { notices } from "@/data/notices";
import {
  Calendar,
  ArrowRight,
  Download,
  Search,
  Globe,
  FileText,
} from "lucide-react";

type Language = "en" | "hi";

const translations = {
  en: {
    title: "Notices & Circulars",
    subtitle:
      "Official notices, circulars, and upcoming events of the organization.",
    all: "All",
    categories: ["Membership", "Events", "Organization", "Service"],
    searchPlaceholder: "Search notices...",
    noResults: "No notices found matching your criteria.",
    readMore: "Read More",
    download: "Download",
    new: "NEW",
    published: "Published",
    attachmentUnavailable: "No attachment available",
  },
  hi: {
    title: "सूचना एवं परिपत्र",
    subtitle:
      "संगठन की आधिकारिक सूचनाएं, परिपत्र और आगामी कार्यक्रमों की जानकारी।",
    all: "सभी",
    categories: ["सदस्यता", "कार्यक्रम", "संगठन", "सेवा"],
    searchPlaceholder: "सूचना खोजें...",
    noResults: "आपकी खोज से मेल खाती कोई सूचना नहीं मिली।",
    readMore: "विस्तार से पढ़ें",
    download: "डाउनलोड",
    new: "नया",
    published: "प्रकाशित",
    attachmentUnavailable: "कोई दस्तावेज़ उपलब्ध नहीं है",
  },
};

const categoryMap: Record<string, string> = {
  सदस्यता: "Membership",
  कार्यक्रम: "Events",
  संगठन: "Organization",
  सेवा: "Service",
};

export default function NoticesPage() {
  const [lang, setLang] = useState<Language>("hi");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(
    null
  );

  const currentT = translations[lang];

  // Get category label
  const getCategoryLabel = (category: string) => {
    if (lang === "hi") return category;
    return categoryMap[category] || category;
  };

  // Format date according to selected language
  const formatDate = (date: string) => {
    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat(
      lang === "hi" ? "hi-IN" : "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    ).format(parsedDate);
  };

  // Filter notices
  const filteredNotices = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return notices.filter((notice) => {
      const matchesCategory =
        filter === "All" ||
        notice.category === filter ||
        categoryMap[notice.category] === filter;

      const matchesSearch =
        !searchText ||
        notice.title.toLowerCase().includes(searchText) ||
        notice.body.toLowerCase().includes(searchText) ||
        notice.category.toLowerCase().includes(searchText) ||
        (categoryMap[notice.category] || "")
          .toLowerCase()
          .includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [filter, search]);

  // Selected notice for details
  const selectedNotice = notices.find(
    (notice) => notice.id === selectedNoticeId
  );

  return (
    <>
      <PageHero
        title={currentT.title}
        description={currentT.subtitle}
      />

      <section
        style={{
          background: "#f8fafc",
          padding: "60px 0",
          minHeight: "60vh",
        }}
      >
        <div
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
            padding: "0 24px",
          }}
        >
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
            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setFilter("All")}
                style={filterButtonStyle(filter === "All")}
              >
                {currentT.all}
              </button>

              {["सदस्यता", "कार्यक्रम", "संगठन", "सेवा"].map(
                (category, index) => {
                  const englishCategory = Object.keys(categoryMap).find(
                    (key) => categoryMap[key] ===
                      categoryMap[category]
                  );

                  const categoryId =
                    categoryMap[category] || category;

                  return (
                    <button
                      type="button"
                      key={category}
                      onClick={() => setFilter(category)}
                      style={filterButtonStyle(
                        filter === category ||
                        filter === categoryId
                      )}
                    >
                      {lang === "hi"
                        ? category
                        : categoryId}
                    </button>
                  );
                }
              )}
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
                onClick={() =>
                  setLang((prev) =>
                    prev === "en" ? "hi" : "en"
                  )
                }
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

              <div
                style={{
                  position: "relative",
                  width: "250px",
                  maxWidth: "100%",
                }}
              >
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

          {/* Results Count */}
          <p
            style={{
              color: "#64748b",
              fontSize: "14px",
              marginBottom: "20px",
            }}
          >
            {lang === "en"
              ? `Showing ${filteredNotices.length} notices`
              : `कुल ${filteredNotices.length} सूचनाएं`}
          </p>

          {/* Notices */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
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
                    setFilter("All");
                    setSearch("");
                  }}
                  style={filterButtonStyle(true)}
                >
                  {lang === "en"
                    ? "Clear Filters"
                    : "फ़िल्टर हटाएं"}
                </button>
              </div>
            ) : (
              filteredNotices.map((notice) => (
                <article
                  key={notice.id}
                  style={{
                    background: "#fff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "16px",
                    padding: "32px",
                    boxShadow:
                      "0 4px 12px rgba(0,0,0,0.02)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "32px",
                    flexWrap: "wrap",
                  }}
                >
                  {/* Notice Content */}
                  <div
                    style={{
                      flex: 1,
                      minWidth: "260px",
                    }}
                  >
                    {/* Meta */}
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
                        {getCategoryLabel(notice.category)}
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
                        {formatDate(notice.date)}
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

                    {/* Title */}
                    <h3
                      style={{
                        fontSize: "22px",
                        fontWeight: 800,
                        color: "#0f172a",
                        margin: "0 0 12px",
                        lineHeight: 1.5,
                      }}
                    >
                      {notice.title}
                    </h3>

                    {/* Body */}
                    <p
                      style={{
                        fontSize: "15px",
                        color: "#475569",
                        lineHeight: "1.8",
                        margin: 0,
                        whiteSpace: "pre-line",
                      }}
                    >
                      {notice.body}
                    </p>
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      minWidth: "160px",
                    }}
                  >
                    {/* Download */}
                    {notice.attachment ? (
                      <a
                        href={notice.attachment}
                        download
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

                    {/* Read More */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedNoticeId(
                          selectedNoticeId === notice.id
                            ? null
                            : notice.id
                        )
                      }
                      style={actionButtonStyle(true)}
                    >
                      {selectedNoticeId === notice.id
                        ? lang === "en"
                          ? "Close"
                          : "बंद करें"
                        : currentT.readMore}

                      <ArrowRight size={16} />
                    </button>
                  </div>

                  {/* Expanded Notice */}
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
                        {notice.title}
                      </h4>

                      <p
                        style={{
                          color: "#475569",
                          lineHeight: 1.8,
                          fontSize: "15px",
                        }}
                      >
                        {notice.body}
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
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}

// Category button styling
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
    boxShadow: active
      ? "0 4px 12px rgba(234, 88, 12, 0.2)"
      : "none",
  } as const;
}

// Action button styling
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
