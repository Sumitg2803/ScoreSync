import React from 'react';

/**
 * Maharashtra Day (May 1 — Realistic Wind-Rippling Bhagwa Zenda Edition):
 * - Smooth animated SVG cloth-wave Bhagwa Zenda (saffron swallowtail flag) rippling naturally in wind
 * - Shimmering silk light-and-shadow fold gradient moving across the flag
 * - Layered Sahyadri / Maratha fort silhouette with waving bastion flags
 * - Ornate subtle Wagh Nakh (tiger claw) heraldic emblem
 */
export const MaharashtraDayScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Golden Sahyadri Sunburst Glow */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-amber-400/30 blur-3xl" />

      {/* Top-Left Realistic Wind-Rippling Bhagwa Zenda */}
      <svg className="absolute top-0 left-0 w-44 h-36 opacity-95" viewBox="0 0 180 140" fill="none">
        <defs>
          <linearGradient id="bhagwaSilk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C2410C" />
            <stop offset="30%" stopColor="#F97316">
              <animate attributeName="offset" values="0.18;0.52;0.18" dur="2.6s" repeatCount="indefinite" />
            </stop>
            <stop offset="55%" stopColor="#EA580C">
              <animate attributeName="offset" values="0.4;0.78;0.4" dur="2.6s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
          <linearGradient id="goldPole" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
        </defs>

        {/* Flagpole with brass finial */}
        <rect x="10" y="6" width="5" height="134" rx="2.5" fill="url(#goldPole)" />
        <circle cx="12.5" cy="6" r="4.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />

        {/* Naturally Rippling Twin-Swallowtail Bhagwa Banner */}
        <path fill="url(#bhagwaSilk)" stroke="#9A3412" strokeWidth="1">
          <animate
            attributeName="d"
            dur="2.6s"
            repeatCount="indefinite"
            values="
              M15 16 C44 8, 72 26, 108 18 C128 14, 148 16, 166 20 L122 44 L158 66 C136 72, 106 58, 74 68 C46 76, 30 62, 15 68 Z;
              M15 16 C44 26, 72 8, 108 22 C128 28, 148 12, 162 28 L118 48 L152 72 C132 58, 106 76, 74 60 C46 50, 30 74, 15 68 Z;
              M15 16 C44 8, 72 26, 108 18 C128 14, 148 16, 166 20 L122 44 L158 66 C136 72, 106 58, 74 68 C46 76, 30 62, 15 68 Z
            "
          />
        </path>

        {/* Subtle Wind Fold Highlight */}
        <path stroke="#FED7AA" strokeWidth="1.4" opacity="0.55" fill="none">
          <animate
            attributeName="d"
            dur="2.6s"
            repeatCount="indefinite"
            values="
              M18 30 C48 22, 76 38, 114 30 C130 27, 142 26, 152 28;
              M18 30 C48 40, 76 22, 114 34 C130 38, 142 24, 150 32;
              M18 30 C48 22, 76 38, 114 30 C130 27, 142 26, 152 28
            "
          />
        </path>
      </svg>

      {/* Ornate Wagh Nakh (Tiger Claw) Subtle Emblem (top-right corner) */}
      <svg className="absolute top-6 right-3 w-20 h-20 opacity-[0.25]" viewBox="0 0 100 100" fill="none">
        <rect x="14" y="42" width="72" height="14" rx="7" fill="#7C2D12" />
        <circle cx="14" cy="49" r="9" fill="none" stroke="#7C2D12" strokeWidth="4" />
        <circle cx="86" cy="49" r="9" fill="none" stroke="#7C2D12" strokeWidth="4" />
        {[28, 42, 56, 70].map((x, idx) => (
          <path key={idx} d={`M${x} 42 Q${x - 6} 18, ${x + 8} 10 Q${x + 2} 26, ${x + 8} 42 Z`} fill="#9A3412" />
        ))}
      </svg>

      {/* Bottom Sahyadri Mountain & Maratha Fort Silhouette with Wind-Rippling Bastion Flags */}
      <svg className="absolute bottom-0 left-0 w-full h-36 opacity-90" viewBox="0 0 420 140" preserveAspectRatio="none">
        <path d="M0 140 V96 L65 62 L145 92 L240 50 L335 84 L420 58 V140 Z" fill="#FED7AA" opacity="0.7" />
        <path
          d="M0 140 V108 H38 V92 H52 V100 H66 V92 H80 V108 H130 V86 H146 V96 H162 V86 H178 V96 H194 V86 H210 V108 H255 V78 H274 V88 H292 V78 H310 V108 H348 V94 H364 V102 H380 V94 H396 V108 H420 V140 Z"
          fill="#9A3412"
        />
        <path d="M162 140 V116 A16 16 0 0 1 194 116 V140 Z" fill="#431407" />

        {/* Left Bastion Wind-Rippling Flag */}
        <g transform="translate(58, 92)">
          <line x1="0" y1="0" x2="0" y2="-28" stroke="#431407" strokeWidth="2" />
          <path fill="#F97316">
            <animate
              attributeName="d"
              dur="2.1s"
              repeatCount="indefinite"
              values="
                M0 -28 Q12 -32, 28 -21 L16 -14 L26 -8 Q12 -4, 0 -8 Z;
                M0 -28 Q12 -22, 26 -17 L14 -12 L24 -4 Q12 -10, 0 -8 Z;
                M0 -28 Q12 -32, 28 -21 L16 -14 L26 -8 Q12 -4, 0 -8 Z
              "
            />
          </path>
        </g>

        {/* Right Higher Bastion Wind-Rippling Flag */}
        <g transform="translate(282, 78)">
          <line x1="0" y1="0" x2="0" y2="-32" stroke="#431407" strokeWidth="2" />
          <path fill="#EA580C">
            <animate
              attributeName="d"
              dur="2.4s"
              repeatCount="indefinite"
              values="
                M0 -32 Q14 -36, 32 -24 L18 -16 L29 -9 Q14 -4, 0 -9 Z;
                M0 -32 Q14 -25, 30 -19 L16 -14 L26 -5 Q14 -11, 0 -9 Z;
                M0 -32 Q14 -36, 32 -24 L18 -16 L29 -9 Q14 -4, 0 -9 Z
              "
            />
          </path>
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
