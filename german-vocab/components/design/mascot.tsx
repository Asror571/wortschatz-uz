import type { CSSProperties } from "react";

export function WortschatzMascot({
  className = "w-44 h-44",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      style={style}
      aria-hidden="true"
    >
      {/* Floating Sparkles */}
      <span className="absolute -top-1 left-2 text-amber-400 text-base animate-pulse">✦</span>
      <span className="absolute top-1/2 -left-3 text-indigo-400 text-xs">✧</span>
      <span className="absolute top-2 -right-1 text-amber-400 text-sm">✦</span>
      <span className="absolute bottom-4 -right-2 text-indigo-300 text-xs">✧</span>

      {/* Speech Bubble */}
      <div className="absolute -top-3 right-0 sm:-right-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-3 py-1.5 rounded-2xl shadow-md border border-indigo-100 dark:border-indigo-900/50 flex items-center gap-1.5 z-10 animate-bounce duration-1000">
        <span className="text-xs font-black tracking-tight text-indigo-950 dark:text-indigo-200">
          Los geht&apos;s! ✨
        </span>
        {/* Tail */}
        <div className="absolute -bottom-1.5 left-4 size-2.5 bg-white dark:bg-slate-900 border-b border-r border-indigo-100 dark:border-indigo-900/50 rotate-45" />
      </div>

      {/* SVG Owl Mascot */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-lg"
      >
        <defs>
          <linearGradient id="owl-body" x1="100" y1="30" x2="100" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" />
            <stop offset="1" stopColor="#4338CA" />
          </linearGradient>
          <linearGradient id="owl-wing" x1="40" y1="90" x2="40" y2="160" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#3730A3" />
          </linearGradient>
          <linearGradient id="owl-belly" x1="100" y1="100" x2="100" y2="175" gradientUnits="userSpaceOnUse">
            <stop stopColor="#EEF2FF" />
            <stop offset="1" stopColor="#E0E7FF" />
          </linearGradient>
          <linearGradient id="book-cover" x1="100" y1="130" x2="100" y2="175" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Owl Ear Tufts */}
        <path d="M52 50 L75 25 L82 60 Z" fill="#4F46E5" />
        <path d="M148 50 L125 25 L118 60 Z" fill="#4F46E5" />
        <path d="M58 48 L73 32 L78 56 Z" fill="#818CF8" />
        <path d="M142 48 L127 32 L122 56 Z" fill="#818CF8" />

        {/* Main Body */}
        <ellipse cx="100" cy="110" rx="62" ry="70" fill="url(#owl-body)" />

        {/* Wings (Left & Right) */}
        <path
          d="M40 100 C35 125 45 155 60 165 C52 145 48 125 52 100 Z"
          fill="url(#owl-wing)"
        />
        <path
          d="M160 100 C165 125 155 155 140 165 C148 145 152 125 148 100 Z"
          fill="url(#owl-wing)"
        />

        {/* Belly */}
        <ellipse cx="100" cy="125" rx="42" ry="46" fill="url(#owl-belly)" />
        {/* Subtle feather marks */}
        <path d="M88 115 Q100 120 112 115" stroke="#C7D2FE" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M82 130 Q100 137 118 130" stroke="#C7D2FE" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M88 145 Q100 151 112 145" stroke="#C7D2FE" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Large Glasses Frames */}
        <circle cx="76" cy="80" r="24" stroke="#FBBF24" strokeWidth="4.5" fill="#FFFFFF" />
        <circle cx="124" cy="80" r="24" stroke="#FBBF24" strokeWidth="4.5" fill="#FFFFFF" />
        {/* Glasses bridge */}
        <path d="M100 78 Q100 74 100 80" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M96 79 L104 79" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />

        {/* Eyes Pupils */}
        <circle cx="79" cy="80" r="10" fill="#1E1B4B" />
        <circle cx="127" cy="80" r="10" fill="#1E1B4B" />
        {/* Eye catchlights */}
        <circle cx="82" cy="77" r="3.5" fill="#FFFFFF" />
        <circle cx="130" cy="77" r="3.5" fill="#FFFFFF" />
        <circle cx="76" cy="83" r="1.5" fill="#FFFFFF" />
        <circle cx="124" cy="83" r="1.5" fill="#FFFFFF" />

        {/* Cute Beak */}
        <path d="M93 88 L107 88 L100 102 Z" fill="#F59E0B" />
        <path d="M96 88 L104 88 L100 97 Z" fill="#FCD34D" />

        {/* Cute Graduation Mortarboard Cap */}
        <polygon points="100,18 152,34 100,48 48,34" fill="#1E1B4B" />
        <polygon points="100,22 146,34 100,45 54,34" fill="#312E81" />
        <rect x="76" y="40" width="48" height="10" rx="3" fill="#1E1B4B" />
        {/* Tassel */}
        <circle cx="100" cy="33" r="3.5" fill="#F59E0B" />
        <path d="M100 34 C120 38 132 45 136 56" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
        <polygon points="134,56 138,56 139,66 133,66" fill="#F59E0B" />

        {/* Open Book in Hands */}
        <g transform="translate(0, 10)">
          {/* Book base cover */}
          <path d="M60 148 Q100 156 100 174 Q100 156 140 148 L142 168 Q100 176 100 188 Q100 176 58 168 Z" fill="url(#book-cover)" />
          {/* Book white pages */}
          <path d="M62 145 Q100 153 100 170 Q100 153 138 145 L138 164 Q100 172 100 184 Q100 172 62 164 Z" fill="#FFFFFF" />
          {/* Page text lines */}
          <line x1="70" y1="152" x2="92" y2="155" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <line x1="70" y1="158" x2="90" y2="161" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <line x1="108" y1="155" x2="130" y2="152" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <line x1="110" y1="161" x2="130" y2="158" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          {/* Owl little talons/thumbs holding book */}
          <ellipse cx="64" cy="155" rx="5" ry="3.5" fill="#F59E0B" />
          <ellipse cx="136" cy="155" rx="5" ry="3.5" fill="#F59E0B" />
        </g>
      </svg>
    </div>
  );
}
