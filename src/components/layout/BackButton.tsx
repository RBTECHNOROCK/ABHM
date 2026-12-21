"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const HIDE_ON = [
  "/members/dashboard",
  "/members/profile",
  "/members/appointments",
  "/members/id-card",
  "/members/plans",
  "/members/notices",
];

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide on home page (exact match)
  if (pathname === "/" || pathname === "/home") {
    return null;
  }

  // Hide on member dashboard & sub-pages (the sub-nav handles navigation)
  if (HIDE_ON.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return null;
  }

  return (
    <button
      onClick={() => router.back()}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 0",
        background: "transparent",
        border: "none",
        color: "#15274B",
        fontWeight: 600,
        fontSize: 14,
        cursor: "pointer",
      }}
    >
      <ArrowLeft size={16} />
      पीछे जाएं
    </button>
  );
}