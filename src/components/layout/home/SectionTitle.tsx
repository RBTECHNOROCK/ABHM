"use client";

import Link from "next/link";

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  link?: string | { href: string; label: string };
}

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  link,
}: SectionTitleProps) {
  // Safely extract href + label
  let href: string | undefined;
  let label: string = "View All";

  if (typeof link === "string" && link.trim()) {
    href = link;
  } else if (
    link &&
    typeof link === "object" &&
    typeof link.href === "string" &&
    link.href.trim()
  ) {
    href = link.href;
    label = link.label || "View All";
  }

  return (
    <div className="section-heading">
      <div>
        <span className="section-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {href && (
        <Link href={href} className="section-link">
          {label} →
        </Link>
      )}
    </div>
  );
}