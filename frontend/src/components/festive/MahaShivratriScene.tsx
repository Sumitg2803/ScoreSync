import React from 'react';

/**
 * Maha Shivratri (Refined Clean Edition):
 * - Crisp, symmetrical, razor-sharp silver-white Trishul with balanced curved prongs & lotus collar
 * - Properly proportioned traditional Damru tied cleanly with sacred red-gold cord (mauli) & taut strikers
 * - Luminous crescent moon nestled in calm cosmic indigo mist
 */
export const MahaShivratriScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Calm Cosmic Nebula Glow */}
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-cyan-500/18 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-indigo-500/22 blur-3xl" />

      {/* Luminous Crescent Moon (top-left) */}
      <svg className="absolute top-8 left-5 w-16 h-16 opacity-90 drop-shadow-[0_0_18px_rgba(226,232,240,0.7)]" viewBox="0 0 80 80">
        <path d="M52 10 A28 28 0 1 0 68 58 A22 22 0 1 1 52 10 Z" fill="#F1F5F9" />
      </svg>

      {/* Clean Subtle Cosmic Halo Ring behind center */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-[0.12]"
        style={{ animation: 'festSpinSlow 60s linear infinite' }}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="68" stroke="#E2E8F0" strokeWidth="0.9" />
      </svg>

      {/* Crisp Symmetrical Trishul + Cleanly Tied Damru (anchored neatly on right edge) */}
      <svg
        className="absolute bottom-6 right-1 w-32 h-[340px] opacity-80 drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]"
        viewBox="0 0 160 360"
        fill="none"
      >
        <defs>
          <linearGradient id="trishulSteel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="damruWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>

        {/* Central Shaft */}
        <rect x="76.5" y="48" width="7" height="304" rx="3.5" fill="url(#trishulSteel)" />

        {/* Central Spearhead Blade (razor-sharp symmetrical leaf shape) */}
        <path
          d="M80 8 L92 42 L80 62 L68 42 Z"
          fill="url(#trishulSteel)"
          stroke="#E0F2FE"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line x1="80" y1="12" x2="80" y2="58" stroke="#38BDF8" strokeWidth="1" opacity="0.8" />

        {/* Left Balanced Curved Prong */}
        <path
          d="M80 112 C42 112, 26 84, 34 44 C36 35, 31 28, 25 26 C35 28, 46 38, 44 58 C42 82, 54 100, 80 100 Z"
          fill="url(#trishulSteel)"
          stroke="#E0F2FE"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Right Balanced Curved Prong (exact mirror) */}
        <path
          d="M80 112 C118 112, 134 84, 126 44 C124 35, 129 28, 135 26 C125 28, 114 38, 116 58 C118 82, 106 100, 80 100 Z"
          fill="url(#trishulSteel)"
          stroke="#E0F2FE"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Lotus Collar / Mount at Base of Prongs */}
        <rect x="69" y="106" width="22" height="8" rx="4" fill="#FBBF24" stroke="#FFFBEB" strokeWidth="1" />
        <circle cx="80" cy="110" r="3" fill="#EA580C" />

        {/* Clean Proportioned Damru tied horizontally to shaft with sacred red-gold cord */}
        <g transform="translate(80, 154) rotate(-14)">
          {/* Left Shell */}
          <path d="M-30 -18 L-2 -3 L-2 3 L-30 18 Z" fill="url(#damruWood)" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Right Shell */}
          <path d="M30 -18 L2 -3 L2 3 L30 18 Z" fill="url(#damruWood)" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Parchment Drum Heads */}
          <ellipse cx="-30" cy="0" rx="4" ry="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" />
          <ellipse cx="30" cy="0" rx="4" ry="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" />
          {/* Tight Zig-Zag Lacing Cords */}
          <path d="M-28 -14 L28 -14 M-28 14 L28 14" stroke="#FEF08A" strokeWidth="1" opacity="0.85" />
          {/* Sacred Mauli Red-Gold Tie Knot at Center */}
          <rect x="-5.5" y="-8" width="11" height="16" rx="3" fill="#DC2626" stroke="#FBBF24" strokeWidth="1.4" />
          {/* Hanging Taut Knotted Striker Cords */}
          <line x1="0" y1="6" x2="-14" y2="26" stroke="#FDE68A" strokeWidth="1.4" />
          <circle cx="-14" cy="26" r="3" fill="#FBBF24" />
          <line x1="0" y1="6" x2="14" y2="26" stroke="#FDE68A" strokeWidth="1.4" />
          <circle cx="14" cy="26" r="3" fill="#FBBF24" />
        </g>

        {/* Clean Subtle Tripundra on Lower Shaft */}
        <path d="M70 218 H90 M70 225 H90 M70 232 H90" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
        <circle cx="80" cy="225" r="2.8" fill="#EF4444" />
      </svg>

      {/* Calm Rising Sacred Stardust */}
      {[12, 28, 48, 66, 84].map((left, i) => (
        <span
          key={i}
          className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-cyan-200/75"
          style={{
            left: `${left}%`,
            animation: `festFloatUp ${10 + i * 1.4}s linear ${-i * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
