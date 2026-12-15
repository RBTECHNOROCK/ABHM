"use client";

import React from "react";

interface ABHMLogoProps {
  size?: number;
  variant?: "full" | "mark" | "wordmark";
  className?: string;
  showTagline?: boolean;
}

const NAVY = "#15274B";
const NAVY_DEEP = "#0B1D45";
const ORANGE = "#E87B27";
const ORANGE_LIGHT = "#F5A45D";
const CREAM = "#FFF7ED";

export default function ABHMLogo({
  size = 48,
  variant = "full",
  className = "",
  showTagline = true,
}: ABHMLogoProps) {
  if (variant === "mark") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="ABHM mark"
        role="img"
      >
        <ABHMMarkDefs />
        <ABHMMarkBody />
      </svg>
    );
  }

  if (variant === "wordmark") {
    return (
      <div className={className} style={{ display: "inline-flex", alignItems: "center", gap: size * 0.2 }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <ABHMMarkDefs />
          <ABHMMarkBody />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
          <span
            style={{
              color: NAVY,
              fontWeight: 800,
              fontSize: size * 0.42,
              letterSpacing: 0.2,
            }}
          >
            अखिल भारतीय हिन्दू महासभा
          </span>
          {showTagline && (
            <span
              style={{
                color: ORANGE,
                fontWeight: 700,
                fontSize: size * 0.22,
                letterSpacing: 0.4,
                marginTop: 2,
              }}
            >
              धर्मो रक्षति रक्षितः
            </span>
          )}
        </div>
      </div>
    );
  }

  // variant === "full" — mark + stacked wordmark
  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: size * 0.2,
      }}
    >
      <svg
        width={size * 1.4}
        height={size * 1.4}
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="ABHM logo"
        role="img"
      >
        <ABHMMarkDefs />
        <ABHMMarkBody />
      </svg>
      <div style={{ textAlign: "center", lineHeight: 1.1 }}>
        <div
          style={{
            color: NAVY,
            fontWeight: 800,
            fontSize: size * 0.32,
            letterSpacing: 0.2,
          }}
        >
          अखिल भारतीय हिन्दू महासभा
        </div>
        {showTagline && (
          <div
            style={{
              color: ORANGE,
              fontWeight: 700,
              fontSize: size * 0.18,
              letterSpacing: 0.4,
              marginTop: 4,
            }}
          >
            धर्मो रक्षति रक्षितः
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------
   Shared SVG defs — gradients, filters, glow
   ---------------------------------------------------------------- */
function ABHMMarkDefs() {
  return (
    <defs>
      {/* Navy radial backdrop */}
      <radialGradient id="abhmNavy" cx="50%" cy="35%" r="75%">
        <stop offset="0%" stopColor="#2C4C86" />
        <stop offset="60%" stopColor={NAVY} />
        <stop offset="100%" stopColor={NAVY_DEEP} />
      </radialGradient>

      {/* Orange radial for the flame */}
      <radialGradient id="abhmFlame" cx="50%" cy="60%" r="60%">
        <stop offset="0%" stopColor="#FFF1D6" />
        <stop offset="45%" stopColor={ORANGE_LIGHT} />
        <stop offset="100%" stopColor={ORANGE} />
      </radialGradient>

      {/* Gold rim */}
      <linearGradient id="abhmRim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FBE0B5" />
        <stop offset="50%" stopColor={ORANGE} />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>

      {/* Soft drop shadow */}
      <filter id="abhmShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0B1D45" floodOpacity="0.35" />
      </filter>

      {/* Inner glow for the flame */}
      <filter id="abhmGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/* ----------------------------------------------------------------
   The emblem itself — shield, lotus petals, sacred flame, chakra ring
   ---------------------------------------------------------------- */
function ABHMMarkBody() {
  return (
    <g filter="url(#abhmShadow)">
      {/* Outer circular rim */}
      <circle cx="60" cy="60" r="56" fill="url(#abhmNavy)" />
      <circle
        cx="60"
        cy="60"
        r="56"
        fill="none"
        stroke="url(#abhmRim)"
        strokeWidth="3"
      />

      {/* Inner ring (subtle) */}
      <circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke="#F5A45D"
        strokeOpacity="0.25"
        strokeWidth="1"
        strokeDasharray="2 3"
      />

      {/* Lotus petals — 12 petals around the center */}
      <g opacity="0.95">
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 360) / 12 - 90;
          const rad = (angle * Math.PI) / 180;
          const r1 = 32;
          const r2 = 44;
          const x1 = 60 + Math.cos(rad) * r1;
          const y1 = 60 + Math.sin(rad) * r1;
          const x2 = 60 + Math.cos(rad) * r2;
          const y2 = 60 + Math.sin(rad) * r2;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#F5A45D"
              strokeOpacity="0.35"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* Shield — the inner white/cream crest */}
      <path
        d="M60 30
           C 44 34, 30 40, 30 56
           C 30 76, 46 90, 60 96
           C 74 90, 90 76, 90 56
           C 90 40, 76 34, 60 30 Z"
        fill={CREAM}
        stroke="url(#abhmRim)"
        strokeWidth="2"
      />

      {/* Inner shield border */}
      <path
        d="M60 35
           C 47 38, 35 43, 35 56
           C 35 73, 49 85, 60 90
           C 71 85, 85 73, 85 56
           C 85 43, 73 38, 60 35 Z"
        fill="none"
        stroke={NAVY}
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Sacred flame — layered teardrop */}
      <g filter="url(#abhmGlow)">
        {/* Outer flame halo */}
        <path
          d="M60 42
             C 52 50, 50 58, 54 66
             C 56 70, 60 73, 60 73
             C 60 73, 64 70, 66 66
             C 70 58, 68 50, 60 42 Z"
          fill={ORANGE_LIGHT}
          opacity="0.55"
        />
        {/* Main flame */}
        <path
          d="M60 46
             C 55 53, 54 60, 57 66
             C 58.5 69, 60 71, 60 71
             C 60 71, 61.5 69, 63 66
             C 66 60, 65 53, 60 46 Z"
          fill="url(#abhmFlame)"
        />
        {/* Inner flame core */}
        <path
          d="M60 52
             C 57.5 56.5, 57 60.5, 58.6 64
             C 59.3 65.5, 60 66.5, 60 66.5
             C 60 66.5, 60.7 65.5, 61.4 64
             C 63 60.5, 62.5 56.5, 60 52 Z"
          fill="#FFF7D6"
        />
      </g>

      {/* Tiny navy base under the flame — like a lotus seat */}
      <path
        d="M48 78
           Q 60 84, 72 78
           Q 60 80, 48 78 Z"
        fill={NAVY}
        opacity="0.85"
      />

      {/* Chakra-style dot at the top of the rim */}
      <circle cx="60" cy="8" r="2.4" fill={ORANGE} />
      <circle cx="60" cy="8" r="1" fill="#FFF1D6" />
    </g>
  );
}