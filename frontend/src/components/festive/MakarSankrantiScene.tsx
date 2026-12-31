import React from 'react';

/**
 * Makar Sankranti / Lohri / Pongal:
 * - Clean sunlit sky-white canvas with detailed diamond kites (cross-spars + ruffled bow tails + manjha strings)
 * - Subtle wooden Charkhi (spool) in bottom-right corner
 * - Warm sunlit rays from top-right
 */
export const MakarSankrantiScene: React.FC = () => {
  const kites = [
    { top: '8%', left: '6%', size: 46, color: '#F97316', accent: '#FACC15', delay: '0s', dur: '16s' },
    { top: '26%', left: '72%', size: 38, color: '#0EA5E9', accent: '#F43F5E', delay: '-4s', dur: '18s' },
    { top: '52%', left: '14%', size: 42, color: '#EC4899', accent: '#22C55E', delay: '-9s', dur: '20s' },
    { top: '12%', left: '44%', size: 32, color: '#EAB308', accent: '#7C3AED', delay: '-12s', dur: '19s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Sunlit Warm Glow */}
      <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-amber-300/35 blur-3xl" />

      {/* Gliding Detailed Kites */}
      {kites.map((k, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: 0,
            left: 0,
            animation: `festKiteGlide ${k.dur} linear ${k.delay} infinite`,
          }}
        >
          <svg width={k.size * 1.6} height={k.size * 2.4} viewBox="0 0 80 120" fill="none">
            {/* Manjha curving string */}
            <path d="M40 42 C32 68, 52 88, 36 120" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" opacity="0.65" />
            {/* Kite Diamond */}
            <path d="M40 6 L72 34 L40 64 L8 34 Z" fill={k.color} stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Inner decorative stripe */}
            <path d="M40 6 L56 34 L40 64 L24 34 Z" fill={k.accent} opacity="0.45" />
            {/* Wooden Cross Spars */}
            <line x1="40" y1="6" x2="40" y2="64" stroke="#78350F" strokeWidth="1.5" />
            <path d="M8 34 Q40 24 72 34" stroke="#78350F" strokeWidth="1.5" fill="none" />
            {/* Triangle Tail */}
            <polygon points="40,64 31,78 49,78" fill={k.accent} />
            {/* Small Bow */}
            <circle cx="38" cy="86" r="2.5" fill={k.color} />
            <circle cx="42" cy="96" r="2.5" fill={k.accent} />
          </svg>
        </div>
      ))}

      {/* Anchored Decorative Kites peeking from upper corners */}
      <svg
        className="absolute top-2 -left-4 w-24 h-28 opacity-80 origin-top-left"
        style={{ animation: 'festSwayGentle 4s ease-in-out infinite' }}
        viewBox="0 0 80 100"
        fill="none"
      >
        <path d="M40 6 L72 32 L40 60 L8 32 Z" fill="#F97316" stroke="#FFF" strokeWidth="2" />
        <line x1="40" y1="6" x2="40" y2="60" stroke="#78350F" strokeWidth="1.6" />
        <path d="M8 32 Q40 22 72 32" stroke="#78350F" strokeWidth="1.6" />
        <polygon points="40,60 30,74 50,74" fill="#FACC15" />
      </svg>

      {/* Subtle Wooden Charkhi (Kite Spool) in bottom-right corner */}
      <svg className="absolute bottom-3 right-3 w-14 h-14 opacity-55" viewBox="0 0 64 64" fill="none">
        <rect x="6" y="29" width="52" height="6" rx="3" fill="#92400E" />
        <rect x="16" y="14" width="32" height="36" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        <line x1="16" y1="22" x2="48" y2="22" stroke="#F59E0B" strokeWidth="2" />
        <line x1="16" y1="30" x2="48" y2="30" stroke="#F97316" strokeWidth="2" />
        <line x1="16" y1="38" x2="48" y2="38" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="15" cy="32" r="9" fill="none" stroke="#92400E" strokeWidth="3" />
        <circle cx="49" cy="32" r="9" fill="none" stroke="#92400E" strokeWidth="3" />
      </svg>
    </div>
  );
};
