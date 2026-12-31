import React from 'react';

/**
 * Maharashtra Day (May 1):
 * - Layered Sahyadri / Maratha fort silhouette (ramparts, turrets & arched gate) along the bottom horizon
 * - Proudly fluttering triangular Bhagwa Zenda (saffron flags) waving on poles
 * - Ornate subtle Wagh Nakh (tiger claw) heraldic emblem watermark in upper-right corner
 * - Drifting marigold petals
 */
export const MaharashtraDayScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Golden Sunburst behind top */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-amber-400/30 blur-3xl" />

      {/* Top-Left Proud Bhagwa Zenda (Saffron Flag) */}
      <svg className="absolute top-0 left-0 w-32 h-32 opacity-90" viewBox="0 0 130 130" fill="none">
        <line x1="12" y1="0" x2="12" y2="125" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        <g style={{ transformOrigin: '14px 36px', animation: 'festFlagWave 2.4s ease-in-out infinite' }}>
          <path d="M14 14 L118 28 L82 44 L112 62 L14 70 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="1.5" />
          <path d="M14 22 L102 32 L72 44 L96 56 L14 62 Z" fill="#F97316" opacity="0.65" />
        </g>
      </svg>

      {/* Ornate Wagh Nakh (Tiger Claw) Subtle Emblem (top-right corner) */}
      <svg className="absolute top-6 right-3 w-20 h-20 opacity-[0.22]" viewBox="0 0 100 100" fill="none">
        <rect x="14" y="42" width="72" height="14" rx="7" fill="#7C2D12" />
        <circle cx="14" cy="49" r="9" fill="none" stroke="#7C2D12" strokeWidth="4" />
        <circle cx="86" cy="49" r="9" fill="none" stroke="#7C2D12" strokeWidth="4" />
        {/* Four curved claws */}
        {[28, 42, 56, 70].map((x, idx) => (
          <path
            key={idx}
            d={`M${x} 42 Q${x - 6} 18, ${x + 8} 10 Q${x + 2} 26, ${x + 8} 42 Z`}
            fill="#9A3412"
          />
        ))}
      </svg>

      {/* Bottom Sahyadri Mountain & Maratha Fort Silhouette with Fort Flags */}
      <svg className="absolute bottom-0 left-0 w-full h-36 opacity-85" viewBox="0 0 420 140" preserveAspectRatio="none">
        {/* Distant Hills */}
        <path d="M0 140 V96 L65 62 L145 92 L240 50 L335 84 L420 58 V140 Z" fill="#FED7AA" opacity="0.7" />
        {/* Fort Wall & Bastions (Raigad silhouette) */}
        <path
          d="M0 140 V108 H38 V92 H52 V100 H66 V92 H80 V108 H130 V86 H146 V96 H162 V86 H178 V96 H194 V86 H210 V108 H255 V78 H274 V88 H292 V78 H310 V108 H348 V94 H364 V102 H380 V94 H396 V108 H420 V140 Z"
          fill="#9A3412"
        />
        {/* Arched Fort Gate */}
        <path d="M162 140 V116 A16 16 0 0 1 194 116 V140 Z" fill="#431407" />
        {/* Mini Waving Bhagwa Flags on Fort Bastions */}
        <g transform="translate(58, 92)">
          <line x1="0" y1="0" x2="0" y2="-26" stroke="#431407" strokeWidth="2" />
          <path
            d="M0 -26 L26 -19 L14 -13 L22 -7 L0 -4 Z"
            fill="#F97316"
            style={{ transformOrigin: '0px -16px', animation: 'festFlagWave 2.1s ease-in-out infinite' }}
          />
        </g>
        <g transform="translate(282, 78)">
          <line x1="0" y1="0" x2="0" y2="-30" stroke="#431407" strokeWidth="2" />
          <path
            d="M0 -30 L30 -22 L16 -15 L26 -8 L0 -5 Z"
            fill="#EA580C"
            style={{ transformOrigin: '0px -18px', animation: 'festFlagWave 2.5s ease-in-out -0.6s infinite' }}
          />
        </g>
      </svg>

      {/* Falling Marigold Petals */}
      {['#F97316', '#FACC15', '#EA580C', '#FB923C', '#FDE047'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-80"
          style={{
            left: `${10 + idx * 18}%`,
            width: 9,
            height: 6,
            backgroundColor: c,
            animation: `festFallDown ${8 + idx * 1.4}s linear ${-idx * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
