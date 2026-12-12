"use client";

import React from "react";

export function BrandMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`shrink-0 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <g transform="translate(5 1) scale(.92)">
        <path
          transform="translate(0 7)"
          d="M40 8H80A34 34 0 0 1 114 42V64A34 34 0 0 1 80 98H56L28 114L40 98A34 34 0 0 1 6 64V42A34 34 0 0 1 40 8Z"
          fill="#5A4FE0"
        />
        <path
          d="M40 8H80A34 34 0 0 1 114 42V64A34 34 0 0 1 80 98H56L28 114L40 98A34 34 0 0 1 6 64V42A34 34 0 0 1 40 8Z"
          fill="#6A5CFF"
        />
        <path
          d="M13 42A27 27 0 0 1 40 15"
          stroke="#9C90FF"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          transform="translate(0 -3)"
          d="M34 76V56A13 13 0 0 1 60 56V76M60 56A13 13 0 0 1 86 56V76"
          stroke="#5A4FE0"
          strokeOpacity=".45"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          transform="translate(0 -6)"
          d="M34 76V56A13 13 0 0 1 60 56V76M60 56A13 13 0 0 1 86 56V76"
          stroke="white"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="73" cy="20" r="6" fill="#FFB648" />
        <circle cx="71" cy="18" r="1.8" fill="#FFE7B8" />
      </g>
    </svg>
  );
}

export function BrandLogo({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label="Lummeo"
      className={`inline-flex shrink-0 items-center gap-2 text-[var(--text)] ${className}`}
    >
      <BrandMark className={compact ? "h-9 w-9" : "h-10 w-10"} />
      <svg
        viewBox="0 0 145 44"
        className={compact ? "h-8 w-[100px]" : "h-9 w-[114px]"}
        aria-hidden="true"
      >
        <text
          x="0"
          y="33"
          fill="currentColor"
          fontFamily="var(--font-ui), Nunito, sans-serif"
          fontSize="38"
          fontWeight="900"
          letterSpacing="-1.14"
        >
          lummeo
        </text>
      </svg>
    </span>
  );
}

export function LummeoHeroGraphic({
  className = "w-48 h-44 sm:w-52 sm:h-48",
}: {
  className?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
    >
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-40"
        style={{
          background: "radial-gradient(circle, #8577FF 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <BrandMark className="relative h-32 w-32 sm:h-36 sm:w-36 drop-shadow-[0_18px_40px_rgba(90,79,224,0.35)]" />
      <span className="absolute -left-2 top-3 -rotate-6 rounded-2xl border border-white/15 bg-white px-3.5 py-1.5 text-sm font-extrabold text-[#141229] shadow-md">
        Hallo! 🇩🇪
      </span>
      <span className="absolute -right-2 bottom-4 rotate-3 rounded-2xl border border-[#E09A2E]/40 bg-[#FFB648] px-3.5 py-1.5 text-sm font-extrabold text-[#2B1B02] shadow-[var(--lm-glow-amber)]">
        Salom! 🇺🇿
      </span>
    </div>
  );
}
