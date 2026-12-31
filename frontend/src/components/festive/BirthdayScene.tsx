import React from 'react';

/**
 * Birthday Theme (Room-Only Host Override):
 * - Triangular striped party bunting flags draped across top
 * - Multi-tier frosted birthday cake with golden platter & flickering candles (bottom-right)
 * - Wrapped gift box with popping lid & silky bow (bottom-left)
 * - Glossy reflective balloons with curly strings rising gently
 */
export const BirthdayScene: React.FC = () => {
  const flags = ['#EC4899', '#FACC15', '#38BDF8', '#A855F7', '#22C55E', '#F97316', '#EC4899', '#38BDF8'];
  const balloons = [
    { left: '8%', color: '#EC4899', dur: '10s', delay: '0s' },
    { left: '26%', color: '#38BDF8', dur: '12s', delay: '-3s' },
    { left: '68%', color: '#FACC15', dur: '11s', delay: '-6s' },
    { left: '86%', color: '#A855F7', dur: '13s', delay: '-2s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Party Bunting Flags */}
      <svg className="absolute top-0 left-0 w-full h-16 opacity-92" viewBox="0 0 420 64" preserveAspectRatio="none">
        <path d="M0 8 Q210 34, 420 8" stroke="#64748B" strokeWidth="1.5" fill="none" />
        {flags.map((c, i) => {
          const x = 18 + i * 50;
          const y = 12 + Math.sin((x / 420) * Math.PI) * 12;
          return (
            <g key={i}>
              <polygon points={`${x - 16},${y} ${x + 16},${y} ${x},${y + 28}`} fill={c} />
              <polygon points={`${x - 8},${y + 2} ${x + 4},${y + 2} ${x - 2},${y + 12}`} fill="#FFFFFF" opacity="0.22" />
            </g>
          );
        })}
      </svg>

      {/* Glossy Rising Balloons with Highlights & Curled Strings */}
      {balloons.map((b, i) => (
        <div key={i} className="absolute bottom-0 opacity-85" style={{ left: b.left, animation: `festFloatUp ${b.dur} ease-in-out ${b.delay} infinite` }}>
          <svg width="38" height="72" viewBox="0 0 38 72">
            <ellipse cx="19" cy="21" rx="14.5" ry="18.5" fill={b.color} />
            <ellipse cx="14" cy="13" rx="3.8" ry="5.5" fill="#FFFFFF" opacity="0.5" />
            <polygon points="16,39 22,39 19,43" fill={b.color} />
            <path d="M19 43 Q12 53, 24 62 Q15 66, 19 71" stroke="#94A3B8" strokeWidth="1.3" fill="none" />
          </svg>
        </div>
      ))}

      {/* Wrapped Gift Box with Gently Popping Lid (Bottom-Left) */}
      <svg className="absolute bottom-2 left-3 w-20 h-20 opacity-90" viewBox="0 0 80 80">
        <rect x="14" y="34" width="52" height="36" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
        <rect x="35" y="34" width="10" height="36" fill="#FACC15" />
        <g style={{ transformOrigin: '40px 34px', animation: 'festLidPop 4.5s ease-in-out infinite' }}>
          <rect x="10" y="24" width="60" height="12" rx="3" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.5" />
          <rect x="35" y="24" width="10" height="12" fill="#FACC15" />
          {/* Silky Ribbon Bow */}
          <ellipse cx="32" cy="20" rx="8" ry="5" transform="rotate(-22 32 20)" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
          <ellipse cx="48" cy="20" rx="8" ry="5" transform="rotate(22 48 20)" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
        </g>
      </svg>

      {/* Multi-Tier Frosted Birthday Cake with Flickering Candles (Bottom-Right) */}
      <svg className="absolute bottom-2 right-2 w-26 h-26 opacity-95" viewBox="0 0 104 104">
        {/* Golden Platter */}
        <ellipse cx="52" cy="94" rx="46" ry="5" fill="#F59E0B" opacity="0.85" />
        {/* Bottom Tier */}
        <rect x="14" y="64" width="76" height="28" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.4" />
        <path d="M14 68 Q28 76, 40 68 Q52 76, 64 68 Q76 76, 90 68 V64 H14 Z" fill="#EC4899" />
        {/* Top Tier */}
        <rect x="26" y="42" width="52" height="24" rx="5" fill="#FCE7F3" stroke="#EC4899" strokeWidth="1.2" />
        <path d="M26 42 H78 V48 Q70 55, 62 48 Q52 55, 42 48 Q34 55, 26 48 Z" fill="#A855F7" />
        {/* Candles */}
        {[38, 52, 66].map((x, idx) => (
          <g key={x}>
            <rect x={x - 2.5} y="24" width="5" height="18" rx="1" fill={idx === 1 ? '#38BDF8' : '#EC4899'} />
            <path
              d={`M${x} 11 C${x + 4} 16, ${x + 4} 22, ${x} 24 C${x - 4} 22, ${x - 4} 16, ${x} 11 Z`}
              fill="#FACC15"
              style={{ transformOrigin: `${x}px 22px`, animation: `festFlicker ${1.2 + idx * 0.25}s infinite` }}
            />
          </g>
        ))}
        {/* Sprinkles */}
        <circle cx="34" cy="76" r="2" fill="#38BDF8" />
        <circle cx="52" cy="80" r="2" fill="#EC4899" />
        <circle cx="72" cy="76" r="2" fill="#22C55E" />
      </svg>
    </div>
  );
};
