"use client";

import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLanguage();
  
  const isHindi = locale === "hi";

  // Do not show the back button on the Home page or Admin pages
  if (pathname === "/" || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div style={{
      maxWidth: "var(--max, 1180px)",
      margin: "0 auto",
      padding: "20px 24px 0",
    }}>
      <button
        onClick={() => router.back()}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "transparent",
          border: "none",
          color: "var(--navy, #102746)",
          fontSize: "14px",
          fontWeight: 600,
          cursor: "pointer",
          padding: "8px 12px",
          borderRadius: "8px",
          transition: "background 0.2s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"}
        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
      >
        <ArrowLeft size={18} />
        {isHindi ? "पीछे जाएं" : "Go Back"}
      </button>
    </div>
  );
}