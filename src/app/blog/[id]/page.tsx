"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { blogPosts } from "@/data/blog";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, User, ArrowLeft } from "lucide-react";
import styles from "./BlogPost.module.css";

export default function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { locale, tr } = useLanguage();
  const isHindi = locale === "hi";
  
  // Unwrap the params (Next.js 15 requirement)
  const resolvedParams = use(params);
  const postId = resolvedParams.id;

  // Find the specific post
  const post = useMemo(() => {
    return blogPosts.find((p) => p.id === postId);
  }, [postId]);

  if (!post) {
    return (
      <ContentSection>
        <div style={{ textAlign: "center", padding: "100px 20px" }}>
          <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>
            {isHindi ? "लेख नहीं मिला" : "Article Not Found"}
          </h1>
          <Link href="/blog" style={{ color: "var(--orange)", fontWeight: 600 }}>
            {isHindi ? "वापस ब्लॉग पर जाएं" : "Back to Blog"}
          </Link>
        </div>
      </ContentSection>
    );
  }

  return (
    <>
      <PageHero 
        title={isHindi ? post.title.hi : post.title.en} 
        description={isHindi ? post.category.hi : post.category.en} 
      />
      
      <ContentSection cream>
        <article className={styles.article}>
          
          {/* Featured Image */}
          <div className={styles.imageWrapper}>
            <img src={post.imageUrl} alt={post.title.en} />
          </div>

          {/* Meta Info */}
          <div className={styles.meta}>
            <span><Calendar size={16} /> {isHindi ? post.date.hi : post.date.en}</span>
            <span><User size={16} /> {isHindi ? post.author.hi : post.author.en}</span>
          </div>

          {/* Main Content (Using excerpt as body for now) */}
          <div className={styles.content}>
            <p className={styles.lead}>
              {isHindi ? post.excerpt.hi : post.excerpt.en}
            </p>
            
            {/* Placeholder for full content */}
            <p>
              {isHindi 
                ? "यहाँ लेख का पूरा विवरण जोड़ा जाएगा। वर्तमान में यह एक डेमो टेक्स्ट है ताकि आप लेआउट देख सकें।" 
                : "The full article content will be added here. Currently, this is demo text so you can see the layout."}
            </p>
            <p>
              {isHindi
                ? "संगठन अपनी गतिविधियों, कार्यक्रमों और विचारों को साझा करने के लिए इस ब्लॉग का उपयोग करता है। यहाँ आपको नवीनतम अपडेट मिलेंगे।"
                : "The organization uses this blog to share its activities, events, and thoughts. Here you will find the latest updates."}
            </p>
          </div>

          {/* Back Button */}
          <div className={styles.backWrapper}>
            <Link href="/blog" className={styles.backBtn}>
              <ArrowLeft size={16} /> {isHindi ? "सभी लेख देखें" : "View All Articles"}
            </Link>
          </div>

        </article>
      </ContentSection>
    </>
  );
}