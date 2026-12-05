"use client";

import React from "react";

export type LumiPose = "wave" | "cheer" | "trophy" | "think" | "sleep";

export interface LumiMascotProps {
  pose?: LumiPose;
  size?: number;
  className?: string;
  label?: string;
}

const POSE_LABELS: Record<LumiPose, string> = {
  wave: "Lumi salom bermoqda",
  cheer: "Lumi sizni olqishlamoqda",
  trophy: "Lumi kubok bilan tabriklamoqda",
  think: "Lumi o'ylamoqda",
  sleep: "Lumi dam olmoqda",
};

export function LumiMascot({
  pose = "wave",
  size = 96,
  className = "",
  label,
}: LumiMascotProps) {
  const ariaLabel = label ?? POSE_LABELS[pose];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className={className}
    >
      <defs>
        <linearGradient id="lumi-body" x1="20" y1="16" x2="100" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="lumi-glow" x1="60" y1="14" x2="60" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="#4F46E5" fillOpacity="0.16" />

      {/* Sparkle / Antenna light */}
      <circle cx="60" cy="14" r="6" fill="url(#lumi-glow)" />
      <path d="M60 20V27" stroke="#4338CA" strokeWidth="4" strokeLinecap="round" />

      {/* Main rounded Soft-3D body */}
      <rect x="24" y="26" width="72" height="72" rx="30" fill="url(#lumi-body)" />
      <rect x="28" y="30" width="64" height="60" rx="26" fill="#4F46E5" fillOpacity="0.35" />

      {/* Belly glow */}
      <ellipse cx="60" cy="78" rx="22" ry="15" fill="#EEF0FF" fillOpacity="0.92" />

      {/* Eyes */}
      {pose === "sleep" ? (
        <>
          <path d="M39 54C42 58 48 58 51 54" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M69 54C72 58 78 58 81 54" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <text x="86" y="34" fill="#F59E0B" fontSize="13" fontWeight="700">Z</text>
          <text x="95" y="24" fill="#F59E0B" fontSize="10" fontWeight="700">z</text>
        </>
      ) : (
        <>
          <circle cx="45" cy="53" r="8.5" fill="#FFFFFF" />
          <circle cx="75" cy="53" r="8.5" fill="#FFFFFF" />
          <circle cx={pose === "think" ? "47" : "46"} cy={pose === "think" ? "51" : "53"} r="4" fill="#100F26" />
          <circle cx={pose === "think" ? "77" : "76"} cy={pose === "think" ? "51" : "53"} r="4" fill="#100F26" />
          <circle cx="44" cy="50.5" r="1.5" fill="#FFFFFF" />
          <circle cx="74" cy="50.5" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Beak / Smile */}
      {pose === "cheer" || pose === "trophy" ? (
        <path d="M53 64C55 70 65 70 67 64Z" fill="#F59E0B" />
      ) : pose === "think" ? (
        <path d="M55 66H65" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M54 64C56.5 68 63.5 68 66 64" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      )}

      {/* Pose-specific wings / props */}
      {pose === "wave" && (
        <>
          <path d="M24 62C14 54 14 42 22 38" stroke="#4F46E5" strokeWidth="9" strokeLinecap="round" />
          <path d="M96 64C102 68 102 78 96 82" stroke="#4338CA" strokeWidth="8" strokeLinecap="round" />
        </>
      )}

      {pose === "cheer" && (
        <>
          <path d="M24 58C14 46 14 34 22 28" stroke="#4F46E5" strokeWidth="9" strokeLinecap="round" />
          <path d="M96 58C106 46 106 34 98 28" stroke="#4F46E5" strokeWidth="9" strokeLinecap="round" />
          <circle cx="18" cy="20" r="3" fill="#F59E0B" />
          <circle cx="102" cy="20" r="3" fill="#22A06B" />
          <circle cx="105" cy="36" r="2.5" fill="#F4607A" />
        </>
      )}

      {pose === "trophy" && (
        <>
          <path d="M24 64C18 68 18 76 24 80" stroke="#4338CA" strokeWidth="8" strokeLinecap="round" />
          <path d="M96 62C104 54 106 46 100 40" stroke="#4F46E5" strokeWidth="8" strokeLinecap="round" />
          {/* Mini gold trophy */}
          <path d="M92 22H108V31C108 35.5 104.5 39 100 39C95.5 39 92 35.5 92 31V22Z" fill="#F59E0B" />
          <rect x="97" y="39" width="6" height="5" fill="#B45309" />
          <rect x="93" y="44" width="14" height="3" rx="1.5" fill="#B45309" />
        </>
      )}

      {pose === "think" && (
        <>
          <circle cx="96" cy="26" r="4" fill="#EEF0FF" stroke="#4F46E5" strokeWidth="2" />
          <circle cx="104" cy="18" r="6" fill="#EEF0FF" stroke="#4F46E5" strokeWidth="2" />
        </>
      )}

      {/* Feet */}
      <rect x="42" y="95" width="12" height="7" rx="3.5" fill="#F59E0B" />
      <rect x="66" y="95" width="12" height="7" rx="3.5" fill="#F59E0B" />
    </svg>
  );
}
