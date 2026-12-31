import React from 'react';

/**
 * Maha Shivratri:
 * - Detailed glowing Trishul (trident) with tied Damru standing gracefully along the side
 * - Luminous crescent moon nestled in cosmic indigo mist at top-left
 * - Subtle rotating cosmic halo & sacred stardust
 */
export const MahaShivratriScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Cosmic Nebula Glow */}
      <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl" />

      {/* Rotating Subtle Sacred Mandala Behind Center */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 opacity-15"
        style={{ animation: 'festSpinSlow 60s linear infinite' }}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="#38BDF8" strokeWidth="1" strokeDasharray="6 6" />
        <circle cx="100" cy="100" r="68" stroke="#E2E8F0" strokeWidth="0.8" />
        <polygon points="100,24 166,138 34,138" stroke="#38BDF8" strokeWidth="1" fill="none" />
        <polygon points="100,176 34,62 166,62" stroke="#FBBF24" strokeWidth="0.8" fill="none" />
      </svg>

      {/* Luminous Crescent Moon (top-left) */}
      <svg className="absolute top-8 left-4 w-20 h-20 opacity-85 drop-shadow-[0_0_20px_rgba(226,232,240,0.7)]" viewBox="0 0 80 80">
        <path
          d="M52 10 A28 28 0 1 0 68 58 A22 22 0 1 1 52 10 Z"
          fill="#E2E8F0"
        />
      </svg>

      {/* Detailed Glowing Trishul & Tied Damru (right side) */}
      <svg
        className="absolute bottom-4 right-2 w-28 h-80 opacity-60 drop-shadow-[0_0_16px_rgba(56,189,248,0.55)]"
        viewBox="0 0 120 320"
        fill="none"
      >
        {/* Center Shaft */}
        <line x1="60" y1="22" x2="60" y2="310" stroke="#E2E8F0" strokeWidth="4.5" strokeLinecap="round" />
        {/* Center Blade */}
        <path d="M60 6 L72 48 L60 62 L48 48 Z" fill="#38BDF8" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Left & Right Curved Prongs */}
        <path
          d="M60 112 C28 112, 18 72, 24 38 L16 46 C20 26, 26 20, 28 20 C34 26, 36 42, 34 62 C32 82, 42 98, 60 98"
          fill="#E2E8F0"
          opacity="0.92"
        />
        <path
          d="M60 112 C92 112, 102 72, 96 38 L104 46 C100 26, 94 20, 92 20 C86 26, 84 42, 86 62 C88 82, 78 98, 60 98"
          fill="#E2E8F0"
          opacity="0.92"
        />
        {/* Ornamental Ring */}
        <circle cx="60" cy="112" r="7" fill="#FBBF24" stroke="#FFF" strokeWidth="1.5" />
        {/* Tied Damru (Hourglass Drum) */}
        <g transform="translate(60, 152) rotate(-18)">
          <polygon points="-24,-14 0,0 -24,14" fill="#D97706" stroke="#FDE68A" strokeWidth="1.5" />
          <polygon points="24,-14 0,0 24,14" fill="#D97706" stroke="#FDE68A" strokeWidth="1.5" />
          <rect x="-4" y="-6" width="8" height="12" rx="2" fill="#FBBF24" />
          <line x1="0" y1="0" x2="-12" y2="20" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="-12" cy="20" r="2.5" fill="#FDE68A" />
        </g>
        {/* Sacred Tripundra Marks */}
        <path d="M52 200 H68 M52 207 H68 M52 214 H68" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <circle cx="60" cy="207" r="2.5" fill="#F97316" />
      </svg>

      {/* Subtle Rising Sacred Stardust */}
      {[12, 26, 44, 62, 78, 90].map((left, i) => (
        <span
          key={i}
          className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-cyan-200/80"
          style={{
            left: `${left}%`,
            animation: `festFloatUp ${9 + i * 1.4}s linear ${-i * 1.8}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
