"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, User, ArrowLeft } from "lucide-react";
import styles from "./BlogPost.module.css";

interface ApiBlog {
  _id: string;
  title: string;
  titleHi?: string;
  content?: string;
  contentHi?: string;
  excerpt?: string;
  excerptHi?: string;
  category?: string;
  categoryHi?: string;
  author?: string;
  authorHi?: string;
  featuredImage?: string;
  status: "DRAFT" | "PUBLISHED";
  publishedAt?: string;
  createdAt: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.abhmbharat.com/api/v1";

function formatDate(dateInput: string | undefined | null): {
  en: string;
  hi: string;
} {
  const d = dateInput ? new Date(dateInput) : new Date();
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

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { locale } = useLanguage();
  const isHindi = locale === "hi";

  // Unwrap params (Next.js 15 requirement)
  const resolvedParams = use(params);
  const postId = resolvedParams.id;

  const [post, setPost] = useState<ApiBlog | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetch(`${API_URL}/blogs/${postId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!active) return;
        if (payload?.success && payload.data) {
          setPost(payload.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [postId]);

  // Loading state
  if (loading) {
    return (
      <ContentSection>
        <div style={{ textAlign: "center", padding: "100px 20px" }}>
          <p style={{ color: "#64748b" }}>
            {isHindi ? "लेख लोड हो रहा है..." : "Loading article..."}
          </p>
        </div>
      </ContentSection>
    );
  }

  // Not found
  if (notFound || !post) {
    return (
      <ContentSection>
        <div style={{ textAlign: "center", padding: "100px 20px" }}>
          <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>
            {isHindi ? "लेख नहीं मिला" : "Article Not Found"}
          </h1>
          <Link
            href="/blog"
            style={{ color: "var(--orange)", fontWeight: 600 }}
          >
            {isHindi ? "वापस ब्लॉग पर जाएं" : "Back to Blog"}
          </Link>
        </div>
      </ContentSection>
    );
  }

  const title = isHindi ? post.titleHi || post.title : post.title;
  const category = isHindi
    ? post.categoryHi || post.category || ""
    : post.category || "";
  const date = formatDate(post.publishedAt || post.createdAt);
  const author = isHindi
    ? post.authorHi || post.author || "प्रशासक"
    : post.author || "Admin";

  // Content — prefer full content, fall back to excerpt
  const leadText = isHindi
    ? post.excerptHi || post.excerpt || ""
    : post.excerpt || "";

  const bodyText = isHindi
    ? post.contentHi || post.content || ""
    : post.content || "";

  return (
    <>
      <PageHero title={title} description={category} />

      <ContentSection cream>
        <article className={styles.article}>
          {post.featuredImage && (
            <div className={styles.imageWrapper}>
              <img src={post.featuredImage} alt={post.title} />
            </div>
          )}

          <div className={styles.meta}>
            <span>
              <Calendar size={16} /> {isHindi ? date.hi : date.en}
            </span>
            <span>
              <User size={16} /> {author}
            </span>
          </div>

          <div className={styles.content}>
            {leadText && <p className={styles.lead}>{leadText}</p>}

            {bodyText ? (
              <p style={{ whiteSpace: "pre-line" }}>{bodyText}</p>
            ) : (
              <p style={{ color: "#94a3b8", fontStyle: "italic" }}>
                {isHindi
                  ? "इस लेख का पूरा विवरण जल्द ही जोड़ा जाएगा।"
                  : "The full article content will be added soon."}
              </p>
            )}
          </div>

          <div className={styles.backWrapper}>
            <Link href="/blog" className={styles.backBtn}>
              <ArrowLeft size={16} />{" "}
              {isHindi ? "सभी लेख देखें" : "View All Articles"}
            </Link>
          </div>
        </article>
      </ContentSection>
    </>
  );
}