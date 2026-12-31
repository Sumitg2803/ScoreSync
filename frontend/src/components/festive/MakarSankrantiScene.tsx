import React from 'react';

/**
 * Makar Sankranti / Lohri / Pongal — Bright Winter Sky & Harvest Celebration:
 * - Multi-depth diamond kites (paper texture lines, bamboo cross-spars, ruffled bow tails & curved manjha)
 * - Detailed wooden Charkhi (kite spool) with wound vibrant thread (bottom-right)
 * - Harvest sugarcane stalks & til-gul accent (bottom-left)
 * - Soft winter sunlight glow
 */
export const MakarSankrantiScene: React.FC = () => {
  const kites = [
    { size: 48, color: '#F97316', accent: '#FACC15', delay: '0s', dur: '16s' },
    { size: 38, color: '#0EA5E9', accent: '#F43F5E', delay: '-4s', dur: '18s' },
    { size: 42, color: '#EC4899', accent: '#22C55E', delay: '-9s', dur: '20s' },
    { size: 30, color: '#EAB308', accent: '#7C3AED', delay: '-13s', dur: '22s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Winter Sun Glow */}
      <div className="absolute -top-16 -right-16 w-60 h-60 rounded-full bg-amber-300/38 blur-3xl" />

      {/* Distant Tiny Sky Kites */}
      <svg className="absolute top-16 right-16 w-8 h-10 opacity-35" viewBox="0 0 40 50">
        <path d="M20 4 L34 18 L20 32 L6 18 Z" fill="#EF4444" />
        <polygon points="20,32 14,42 26,42" fill="#FACC15" />
      </svg>
      <svg className="absolute top-28 left-24 w-6 h-8 opacity-30" viewBox="0 0 40 50">
        <path d="M20 4 L34 18 L20 32 L6 18 Z" fill="#7C3AED" />
        <polygon points="20,32 14,42 26,42" fill="#38BDF8" />
      </svg>

      {/* Multi-Depth Gliding Detailed Kites */}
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
            <path d="M40 42 C30 68, 54 88, 36 120" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
            <path d="M40 6 L72 34 L40 64 L8 34 Z" fill={k.color} stroke="#FFFFFF" strokeWidth="1.5" />
            <path d="M40 6 L56 34 L40 64 L24 34 Z" fill={k.accent} opacity="0.45" />
            <line x1="40" y1="6" x2="40" y2="64" stroke="#78350F" strokeWidth="1.5" />
            <path d="M8 34 Q40 22 72 34" stroke="#78350F" strokeWidth="1.5" fill="none" />
            <polygon points="40,64 31,78 49,78" fill={k.accent} />
            <circle cx="38" cy="86" r="2.5" fill={k.color} />
            <circle cx="42" cy="96" r="2.5" fill={k.accent} />
          </svg>
        </div>
      ))}

      {/* Peeking Corner Hero Kite */}
      <svg
        className="absolute top-2 -left-4 w-24 h-28 opacity-85 origin-top-left"
        style={{ animation: 'festSwayGentle 4s ease-in-out infinite' }}
        viewBox="0 0 80 100"
        fill="none"
      >
        <path d="M40 6 L72 32 L40 60 L8 32 Z" fill="#F97316" stroke="#FFF" strokeWidth="2" />
        <path d="M40 6 L54 32 L40 60 L26 32 Z" fill="#FACC15" opacity="0.5" />
        <line x1="40" y1="6" x2="40" y2="60" stroke="#78350F" strokeWidth="1.6" />
        <path d="M8 32 Q40 20 72 32" stroke="#78350F" strokeWidth="1.6" />
        <polygon points="40,60 30,74 50,74" fill="#FACC15" />
      </svg>

      {/* Harvest Sugarcane Stalks & Til-Gul Plate (Bottom-Left) */}
      <svg className="absolute bottom-1 left-2 w-24 h-24 opacity-75" viewBox="0 0 96 96" fill="none">
        <path d="M18 94 L28 16" stroke="#15803D" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M22 68 L26 68 M24 48 L28 48 M26 30 L30 30" stroke="#FEF08A" strokeWidth="1.8" />
        <path d="M28 18 Q48 10, 56 26 M26 24 Q8 16, 4 30" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Til-Gul Ladoo plate */}
        <ellipse cx="56" cy="84" rx="22" ry="6" fill="#D97706" />
        <circle cx="48" cy="76" r="7" fill="#FDE68A" stroke="#B45309" strokeWidth="1" />
        <circle cx="62" cy="76" r="7" fill="#FCD34D" stroke="#B45309" strokeWidth="1" />
        <circle cx="55" cy="68" r="6.5" fill="#FEF3C7" stroke="#B45309" strokeWidth="1" />
      </svg>

      {/* Detailed Wooden Charkhi Spool (Bottom-Right) */}
      <svg className="absolute bottom-3 right-3 w-16 h-16 opacity-75" viewBox="0 0 64 64" fill="none">
        <rect x="4" y="29" width="56" height="6" rx="3" fill="#78350F" />
        <rect x="16" y="14" width="32" height="36" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
        {[20, 26, 32, 38, 44].map((y, i) => (
          <line key={y} x1="16" y1={y} x2="48" y2={y} stroke={i % 2 === 0 ? '#F97316' : '#EC4899'} strokeWidth="2.2" />
        ))}
        <circle cx="14" cy="32" r="9.5" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
        <circle cx="14" cy="32" r="3" fill="#FEF3C7" />
        <circle cx="50" cy="32" r="9.5" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
        <circle cx="50" cy="32" r="3" fill="#FEF3C7" />
      </svg>
    </div>
  );
};
