"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, User, ArrowRight } from "lucide-react";
import styles from "./Blog.module.css";

// ---------------------------------------------------------------------------
// Backend + display types
// ---------------------------------------------------------------------------
interface ApiBlog {
  _id: string;
  title: string;
  titleHi?: string;
  excerpt?: string;
  excerptHi?: string;
  category?: string;
  categoryHi?: string;
  author?: string;
  authorHi?: string;
  featuredImage?: string;
  isFeatured?: boolean;
  status: "DRAFT" | "PUBLISHED";
  publishedAt?: string;
  createdAt: string;
}

// Same shape as the old `BlogPost` from src/data/blog.ts
interface DisplayBlog {
  id: string;
  title: { en: string; hi: string };
  excerpt: { en: string; hi: string };
  category: { en: string; hi: string };
  date: { en: string; hi: string };
  author: { en: string; hi: string };
  imageUrl: string;
  isFeatured?: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

function formatDate(dateInput: string | undefined | null): {
  en: string;
  hi: string;
} {
  if (!dateInput) {
    const now = new Date();
    return {
      en: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(now),
      hi: new Intl.DateTimeFormat("hi-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now),
    };
  }
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return { en: "", hi: "" };
  try {
    return {
      en: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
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

function mapApiToDisplay(b: ApiBlog): DisplayBlog {
  const date = formatDate(b.publishedAt || b.createdAt);
  return {
    id: b._id, // ← if the detail page uses slugs, switch to b.slug
    title: { en: b.title || "", hi: b.titleHi || b.title || "" },
    excerpt: { en: b.excerpt || "", hi: b.excerptHi || b.excerpt || "" },
    category: { en: b.category || "", hi: b.categoryHi || b.category || "" },
    date,
    author: { en: b.author || "Admin", hi: b.authorHi || "प्रशासक" },
    imageUrl: b.featuredImage || "",
    isFeatured: b.isFeatured,
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function BlogPage() {
  const { locale, tr } = useLanguage();
  const [filter, setFilter] = useState("All");
  const isHindi = locale === "hi";

  const [blogPosts, setBlogPosts] = useState<DisplayBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ui = {
    title: tr("ब्लॉग एवं समाचार"),
    desc: tr("संगठन की नवीनतम गतिविधियों, समाचारों और विचारों की जानकारी।"),
    all: isHindi ? "सभी" : "All",
    readMore: isHindi ? "और पढ़ें" : "Read More",
    featured: isHindi ? "विशेष लेख" : "Featured Article",
    noResults: isHindi ? "कोई लेख नहीं मिला।" : "No articles found.",
    loading: isHindi ? "लेख लोड हो रहे हैं..." : "Loading articles...",
    loadError: isHindi ? "लेख लोड नहीं हो सके।" : "Couldn't load articles.",
  };

  // Fetch blogs from backend
  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/blogs?limit=20`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && Array.isArray(payload.data)) {
          setBlogPosts(payload.data.map(mapApiToDisplay));
        } else {
          setError(payload?.message || "Invalid response");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Network error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Categories — built from actual posts
  const categories = useMemo(() => {
    const cats = new Set(
      blogPosts.map((post) => post.category.en).filter(Boolean)
    );
    return ["All", ...Array.from(cats)];
  }, [blogPosts]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    if (filter === "All") return blogPosts;
    return blogPosts.filter((post) => post.category.en === filter);
  }, [filter, blogPosts]);

  const featuredPost = filteredPosts.find((post) => post.isFeatured);
  const regularPosts = filteredPosts.filter((post) => !post.isFeatured);

  return (
    <>
      <PageHero title={ui.title} description={ui.desc} />

      <ContentSection cream>
        <div className={styles.container}>
          {/* Loading / error */}
          {loading && (
            <div className={styles.noResults} style={{ opacity: 0.7 }}>
              {ui.loading}
            </div>
          )}

          {error && !loading && (
            <div className={styles.noResults} style={{ color: "#dc2626" }}>
              {ui.loadError} {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Category Filter */}
              {categories.length > 1 && (
                <div className={styles.filterBar}>
                  {categories.map((cat) => {
                    const catItem = blogPosts.find(
                      (i) => i.category.en === cat
                    );
                    const label =
                      cat === "All"
                        ? ui.all
                        : isHindi && catItem
                        ? catItem.category.hi
                        : cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`${styles.filterBtn} ${
                          filter === cat ? styles.active : ""
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredPosts.length === 0 ? (
                <div className={styles.noResults}>{ui.noResults}</div>
              ) : (
                <>
                  {/* Featured Post */}
                  {featuredPost && (
                    <article className={styles.featuredCard}>
                      <div className={styles.featuredImage}>
                        {featuredPost.imageUrl ? (
                          <img
                            src={featuredPost.imageUrl}
                            alt={featuredPost.title.en}
                          />
                        ) : null}
                      </div>
                      <div className={styles.featuredContent}>
                        <span className={styles.categoryBadge}>
                          {isHindi
                            ? featuredPost.category.hi
                            : featuredPost.category.en}
                        </span>
                        <h2>
                          {isHindi
                            ? featuredPost.title.hi
                            : featuredPost.title.en}
                        </h2>
                        <p>
                          {isHindi
                            ? featuredPost.excerpt.hi
                            : featuredPost.excerpt.en}
                        </p>

                        <div className={styles.meta}>
                          <span>
                            <Calendar size={14} />{" "}
                            {isHindi
                              ? featuredPost.date.hi
                              : featuredPost.date.en}
                          </span>
                          <span>
                            <User size={14} />{" "}
                            {isHindi
                              ? featuredPost.author.hi
                              : featuredPost.author.en}
                          </span>
                        </div>

                        <Link
                          href={`/blog/${featuredPost.id}`}
                          className={styles.readMoreBtn}
                        >
                          {ui.readMore} <ArrowRight size={16} />
                        </Link>
                      </div>
                    </article>
                  )}

                  {/* Regular Posts Grid */}
                  <div className={styles.grid}>
                    {regularPosts.map((post) => (
                      <article key={post.id} className={styles.card}>
                        <div className={styles.imageWrapper}>
                          {post.imageUrl ? (
                            <img src={post.imageUrl} alt={post.title.en} />
                          ) : null}
                        </div>
                        <div className={styles.content}>
                          <span className={styles.categoryBadge}>
                            {isHindi ? post.category.hi : post.category.en}
                          </span>
                          <h3>{isHindi ? post.title.hi : post.title.en}</h3>
                          <p>
                            {isHindi ? post.excerpt.hi : post.excerpt.en}
                          </p>

                          <div className={styles.meta}>
                            <span>
                              <Calendar size={14} />{" "}
                              {isHindi ? post.date.hi : post.date.en}
                            </span>
                          </div>

                          <Link
                            href={`/blog/${post.id}`}
                            className={styles.cardLink}
                          >
                            {ui.readMore} <ArrowRight size={14} />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </ContentSection>
    </>
  );
}