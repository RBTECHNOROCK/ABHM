"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { blogPosts } from "@/data/blog";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, User, ArrowRight } from "lucide-react";
import styles from "./Blog.module.css";

export default function BlogPage() {
  const { locale, tr } = useLanguage();
  const [filter, setFilter] = useState("All");
  const isHindi = locale === "hi";

  const ui = {
    title: tr("ब्लॉग एवं समाचार"),
    desc: tr("संगठन की नवीनतम गतिविधियों, समाचारों और विचारों की जानकारी।"),
    all: isHindi ? "सभी" : "All",
    readMore: isHindi ? "और पढ़ें" : "Read More",
    featured: isHindi ? "विशेष लेख" : "Featured Article",
    noResults: isHindi ? "कोई लेख नहीं मिला।" : "No articles found.",
  };

  const categories = useMemo(() => {
    const cats = new Set(blogPosts.map((post) => post.category.en));
    return ["All", ...Array.from(cats)];
  }, []);

  const filteredPosts = useMemo(() => {
    if (filter === "All") return blogPosts;
    return blogPosts.filter((post) => post.category.en === filter);
  }, [filter]);

  const featuredPost = filteredPosts.find((post) => post.isFeatured);
  const regularPosts = filteredPosts.filter((post) => !post.isFeatured);

  return (
    <>
      <PageHero title={ui.title} description={ui.desc} />
      
      <ContentSection cream>
        <div className={styles.container}>
          
          {/* Category Filter */}
          <div className={styles.filterBar}>
            {categories.map((cat) => {
              const catItem = blogPosts.find((i) => i.category.en === cat);
              const label = cat === "All" ? ui.all : (isHindi && catItem ? catItem.category.hi : cat);
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`${styles.filterBtn} ${filter === cat ? styles.active : ""}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredPosts.length === 0 ? (
            <div className={styles.noResults}>{ui.noResults}</div>
          ) : (
            <>
              {/* Featured Post */}
              {featuredPost && (
                <article className={styles.featuredCard}>
                  <div className={styles.featuredImage}>
                    <img src={featuredPost.imageUrl} alt={featuredPost.title.en} />
                  </div>
                  <div className={styles.featuredContent}>
                    <span className={styles.categoryBadge}>
                      {isHindi ? featuredPost.category.hi : featuredPost.category.en}
                    </span>
                    <h2>{isHindi ? featuredPost.title.hi : featuredPost.title.en}</h2>
                    <p>{isHindi ? featuredPost.excerpt.hi : featuredPost.excerpt.en}</p>
                    
                    <div className={styles.meta}>
                      <span><Calendar size={14} /> {isHindi ? featuredPost.date.hi : featuredPost.date.en}</span>
                      <span><User size={14} /> {isHindi ? featuredPost.author.hi : featuredPost.author.en}</span>
                    </div>

                    <Link href={`/blog/${featuredPost.id}`} className={styles.readMoreBtn}>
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
                      <img src={post.imageUrl} alt={post.title.en} />
                    </div>
                    <div className={styles.content}>
                      <span className={styles.categoryBadge}>
                        {isHindi ? post.category.hi : post.category.en}
                      </span>
                      <h3>{isHindi ? post.title.hi : post.title.en}</h3>
                      <p>{isHindi ? post.excerpt.hi : post.excerpt.en}</p>
                      
                      <div className={styles.meta}>
                        <span><Calendar size={14} /> {isHindi ? post.date.hi : post.date.en}</span>
                      </div>

                      <Link href={`/blog/${post.id}`} className={styles.cardLink}>
                        {ui.readMore} <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

        </div>
      </ContentSection>
    </>
  );
}