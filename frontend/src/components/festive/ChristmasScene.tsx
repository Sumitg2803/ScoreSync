import React from 'react';

/**
 * Christmas:
 * - Pine-branch & holly garlands with glossy red/gold baubles at top corners
 * - True 6-point crystalline snowflakes falling smoothly
 * - Snow-capped bottom horizon with tiny evergreen pine trees
 * - Santa sleigh silhouette gliding across the top
 */
export const ChristmasScene: React.FC = () => {
  const flakes = [8, 20, 34, 48, 62, 76, 88];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top-Left & Top-Right Pine Branch Garlands with Glossy Baubles */}
      <svg className="absolute top-0 left-0 w-36 h-24 opacity-90" viewBox="0 0 150 96" fill="none">
        <path d="M0 0 Q55 36, 132 10" stroke="#14532D" strokeWidth="12" strokeLinecap="round" />
        <path d="M0 0 Q55 36, 132 10" stroke="#16A34A" strokeWidth="6" strokeDasharray="6 6" />
        <circle cx="38" cy="28" r="8" fill="#DC2626" stroke="#FDE047" strokeWidth="1.5" />
        <circle cx="76" cy="30" r="7" fill="#FACC15" stroke="#FFF" strokeWidth="1.5" />
        <circle cx="110" cy="22" r="6" fill="#DC2626" stroke="#FFF" strokeWidth="1" />
      </svg>
      <svg className="absolute top-0 right-0 w-36 h-24 opacity-90 -scale-x-100" viewBox="0 0 150 96" fill="none">
        <path d="M0 0 Q55 36, 132 10" stroke="#14532D" strokeWidth="12" strokeLinecap="round" />
        <path d="M0 0 Q55 36, 132 10" stroke="#16A34A" strokeWidth="6" strokeDasharray="6 6" />
        <circle cx="38" cy="28" r="8" fill="#FACC15" stroke="#FFF" strokeWidth="1.5" />
        <circle cx="76" cy="30" r="7" fill="#DC2626" stroke="#FDE047" strokeWidth="1.5" />
      </svg>

      {/* Subtle Santa Sleigh Silhouette gliding across top */}
      <div
        className="absolute top-12 left-0 opacity-40"
        style={{ animation: 'festSleighAcross 22s linear infinite' }}
      >
        <svg width="86" height="28" viewBox="0 0 100 32" fill="#14532D">
          <path d="M6 22 Q16 26, 28 22 L30 14 L18 14 L16 20 Z" />
          <circle cx="22" cy="10" r="3" />
          <line x1="30" y1="18" x2="62" y2="16" stroke="#14532D" strokeWidth="1.2" />
          <ellipse cx="68" cy="18" rx="6" ry="3.5" />
          <line x1="72" y1="14" x2="76" y2="8" stroke="#14532D" strokeWidth="1.5" />
          <ellipse cx="86" cy="16" rx="6" ry="3.5" />
          <line x1="90" y1="12" x2="94" y2="6" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      </div>

      {/* True 6-Point Crystalline Snowflakes */}
      {flakes.map((left, i) => (
        <svg
          key={i}
          className="absolute top-0 text-sky-400/75"
          style={{
            left: `${left}%`,
            animation: `festFallDown ${7 + (i % 3) * 2.5}s linear ${-i * 1.7}s infinite`,
          }}
          width={14 + (i % 3) * 5}
          height={14 + (i % 3) * 5}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="5" y1="5" x2="19" y2="19" />
          <line x1="19" y1="5" x2="5" y2="19" />
        </svg>
      ))}

      {/* Snow-Capped Bottom Horizon & Mini Pines */}
      <svg className="absolute bottom-0 left-0 w-full h-24 opacity-90" viewBox="0 0 420 96" preserveAspectRatio="none">
        {/* Mini Pine Tree Left */}
        <polygon points="36,36 16,74 56,74" fill="#15803D" />
        <polygon points="36,24 20,56 52,56" fill="#16A34A" />
        <circle cx="36" cy="22" r="3" fill="#FACC15" />
        {/* Mini Pine Tree Right */}
        <polygon points="384,42 366,76 402,76" fill="#15803D" />
        <polygon points="384,30 370,60 398,60" fill="#16A34A" />
        <circle cx="384" cy="28" r="3" fill="#DC2626" />
        {/* Snow Drift */}
        <path d="M0 96 V72 Q70 56, 150 72 Q250 86, 340 66 Q390 56, 420 70 V96 Z" fill="#FFFFFF" />
      </svg>
    </div>
  );
};
