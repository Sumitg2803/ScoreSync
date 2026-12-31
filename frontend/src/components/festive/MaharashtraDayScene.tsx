import React from 'react';

/**
 * Maharashtra Day (May 1 — Front-and-Center Maratha Heritage Showcase):
 * ALL hero elements positioned cleanly in open, immediately visible zones (NEVER buried behind bottom buttons!):
 * - Top edge: Saffron marigold floral garland corners + grand wind-rippling Bhagwa Zenda (top-left)
 * - Top-right: High-contrast metallic Wagh Nakh (4 forged claws, crossbar, finger rings)
 * - Upper-mid open horizon (behind/around logo!): Layered Sahyadri peaks, moving clouds,
 *   masonry Raigad-inspired Maratha Fort, Nagarkhana gateway, watchtower & 2 wind-rippling bastion flags
 * - Mid-left open margin: Traditional Maratha Round Shield (Dhal) with 4 brass bosses & crossed Talwar sword
 * - Full-screen: Drifting marigold petals
 * All <defs> gradients are inlined directly inside their own <svg> for 100% mobile & WebView compatibility.
 */
export const MaharashtraDayScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Golden Sahyadri Morning Sun Glow */}
      <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-80 h-56 rounded-full bg-amber-300/38 blur-3xl" />

      {/* Drifting Sahyadri Clouds */}
      <svg
        className="absolute top-[14%] left-0 w-36 h-12 opacity-60"
        style={{ animation: 'festCloudDrift 34s linear infinite' }}
        viewBox="0 0 140 48"
        fill="#FFFFFF"
      >
        <path d="M18 38 H118 A16 16 0 0 0 112 12 A24 24 0 0 0 68 8 A20 20 0 0 0 28 18 A14 14 0 0 0 18 38 Z" />
      </svg>

      {/* Subtle Saffron Marigold Corner Floral Clusters across Top Edge */}
      <svg className="absolute top-0 left-0 w-full h-10 opacity-90" viewBox="0 0 420 40" preserveAspectRatio="none">
        {[12, 34, 56, 364, 386, 408].map((x, i) => (
          <g key={x} transform={`translate(${x}, ${i % 2 === 0 ? 12 : 16})`}>
            <circle cx="0" cy="0" r="8" fill={i % 2 === 0 ? '#EA580C' : '#FACC15'} stroke="#9A3412" strokeWidth="1" />
            <circle cx="0" cy="0" r="4" fill={i % 2 === 0 ? '#FDBA74' : '#F59E0B'} />
          </g>
        ))}
      </svg>

      {/* Top-Left Grand Realistic Wind-Rippling Bhagwa Zenda */}
      <svg className="absolute top-2 left-0 w-44 h-36 opacity-95 drop-shadow-[0_6px_12px_rgba(124,45,18,0.28)]" viewBox="0 0 190 150" fill="none">
        <defs>
          <linearGradient id="mhFlagSilkMain" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="28%" stopColor="#F97316">
              <animate attributeName="offset" values="0.16;0.5;0.16" dur="2.5s" repeatCount="indefinite" />
            </stop>
            <stop offset="56%" stopColor="#C2410C">
              <animate attributeName="offset" values="0.4;0.78;0.4" dur="2.5s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
          <linearGradient id="mhPoleMain" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
        </defs>
        <rect x="10" y="6" width="5.5" height="140" rx="2.5" fill="url(#mhPoleMain)" stroke="#451A03" strokeWidth="0.6" />
        <path d="M12.75 0 L17 9 L12.75 11 L8.5 9 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="0.8" />
        <line x1="15" y1="22" x2="18" y2="22" stroke="#78350F" strokeWidth="2" />
        <line x1="15" y1="64" x2="18" y2="64" stroke="#78350F" strokeWidth="2" />
        <path fill="url(#mhFlagSilkMain)" stroke="#7C2D12" strokeWidth="1" strokeLinejoin="round">
          <animate
            attributeName="d"
            dur="2.5s"
            repeatCount="indefinite"
            values="
              M16 18 C46 8, 78 28, 118 18 C142 12, 162 15, 180 20 L130 46 L170 72 C146 78, 112 62, 78 72 C48 80, 30 66, 16 70 Z;
              M16 18 C46 28, 78 8, 118 24 C142 32, 162 12, 174 30 L126 52 L162 78 C140 62, 112 82, 78 64 C48 52, 30 78, 16 70 Z;
              M16 18 C46 8, 78 28, 118 18 C142 12, 162 15, 180 20 L130 46 L170 72 C146 78, 112 62, 78 72 C48 80, 30 66, 16 70 Z
            "
          />
        </path>
        <path stroke="#FED7AA" strokeWidth="1.6" opacity="0.65" fill="none">
          <animate
            attributeName="d"
            dur="2.5s"
            repeatCount="indefinite"
            values="
              M20 33 C52 24, 82 40, 122 31 C140 27, 152 27, 164 29;
              M20 33 C52 43, 82 23, 122 36 C138 41, 150 25, 160 34;
              M20 33 C52 24, 82 40, 122 31 C140 27, 152 27, 164 29
            "
          />
        </path>
      </svg>

      {/* Top-Right Historically Recognisable Metallic Wagh Nakh (clearly visible!) */}
      <svg className="absolute top-11 right-2 w-24 h-24 opacity-80 drop-shadow-sm" viewBox="0 0 120 110" fill="none">
        <defs>
          <linearGradient id="mhWaghSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="40%" stopColor="#64748B" />
            <stop offset="70%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        <rect x="18" y="54" width="84" height="14" rx="5" fill="url(#mhWaghSteel)" stroke="#1E293B" strokeWidth="1.4" />
        <circle cx="16" cy="61" r="10" fill="none" stroke="url(#mhWaghSteel)" strokeWidth="4.5" />
        <circle cx="104" cy="61" r="10" fill="none" stroke="url(#mhWaghSteel)" strokeWidth="4.5" />
        {[34, 50, 66, 82].map((x, idx) => (
          <g key={idx}>
            <path
              d={`M${x - 4} 54 C${x - 8} 34, ${x - 2} 14, ${x + 12} 8 C${x + 4} 20, ${x + 8} 36, ${x + 6} 54 Z`}
              fill="url(#mhWaghSteel)"
              stroke="#0F172A"
              strokeWidth="1.1"
            />
            <path d={`M${x} 52 C${x - 3} 34, ${x + 1} 19, ${x + 9} 12`} stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
          </g>
        ))}
        <circle cx="30" cy="61" r="2.2" fill="#D97706" />
        <circle cx="90" cy="61" r="2.2" fill="#D97706" />
      </svg>

      {/* FRONT-AND-CENTER Sahyadri Mountains & Detailed Maratha Fort Horizon (open mid-screen zone above buttons!) */}
      <svg className="absolute top-[30%] left-0 w-full h-44 opacity-85" viewBox="0 0 420 176" preserveAspectRatio="none">
        <defs>
          <linearGradient id="mhFortStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B47249" />
            <stop offset="100%" stopColor="#6C3315" />
          </linearGradient>
          <linearGradient id="mhMountainFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFEDD5" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Layered Sahyadri Peaks */}
        <path d="M0 176 V112 L58 58 L128 96 L208 42 L288 94 L356 54 L420 92 V176 Z" fill="url(#mhMountainFar)" />
        <path d="M0 176 V126 L78 82 L154 114 L238 72 L322 108 L420 84 V176 Z" fill="#FDBA74" opacity="0.55" />

        {/* Masonry Raigad-Inspired Maratha Fort Wall, Bastions & Watchtower */}
        <path
          d="M0 176 V128 H34 V104 H50 V114 H66 V104 H82 V128 H126 V92 H142 V102 H158 V92 H174 V102 H190 V92 H206 V128 H254 V78 H272 V88 H290 V78 H308 V128 H344 V106 H360 V114 H376 V106 H392 V128 H420 V176 Z"
          fill="url(#mhFortStone)"
          stroke="#431407"
          strokeWidth="1.2"
          opacity="0.72"
        />
        {/* Masonry Lines */}
        <path d="M126 110 H206 M126 126 H206 M254 96 H308 M254 112 H308 M0 144 H420" stroke="#431407" strokeWidth="0.9" opacity="0.35" />
        {/* Nagarkhana Gateway Arch */}
        <path d="M154 176 V134 A12 14 0 0 1 178 134 V176 Z" fill="#3B1508" opacity="0.82" />
        {/* Watchtower slit */}
        <rect x="278" y="92" width="5" height="11" rx="2" fill="#2B0E04" opacity="0.8" />

        {/* Bastion Wind-Rippling Flag 1 */}
        <g transform="translate(58, 104)">
          <line x1="0" y1="0" x2="0" y2="-32" stroke="#431407" strokeWidth="2.4" />
          <path fill="#F97316" stroke="#9A3412" strokeWidth="0.7">
            <animate
              attributeName="d"
              dur="2.7s"
              repeatCount="indefinite"
              values="
                M0 -32 Q14 -36, 32 -24 L18 -16 L28 -9 Q14 -4, 0 -8 Z;
                M0 -32 Q14 -24, 30 -19 L16 -13 L26 -4 Q14 -10, 0 -8 Z;
                M0 -32 Q14 -36, 32 -24 L18 -16 L28 -9 Q14 -4, 0 -8 Z
              "
            />
          </path>
        </g>

        {/* Bastion Wind-Rippling Flag 2 (Watchtower Peak) */}
        <g transform="translate(281, 78)">
          <line x1="0" y1="0" x2="0" y2="-38" stroke="#431407" strokeWidth="2.6" />
          <path fill="#EA580C" stroke="#7C2D12" strokeWidth="0.7">
            <animate
              attributeName="d"
              dur="2.0s"
              repeatCount="indefinite"
              values="
                M0 -38 Q16 -43, 38 -27 L22 -18 L34 -9 Q16 -4, 0 -10 Z;
                M0 -38 Q16 -27, 36 -21 L18 -14 L32 -4 Q16 -12, 0 -10 Z;
                M0 -38 Q16 -43, 38 -27 L22 -18 L34 -9 Q16 -4, 0 -10 Z
              "
            />
          </path>
        </g>

        {/* Fade bottom edge softly into canvas */}
        <linearGradient id="mhFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.92" />
        </linearGradient>
        <rect x="0" y="138" width="420" height="38" fill="url(#mhFadeBottom)" />
      </svg>

      {/* Mid-Left Traditional Maratha Round Shield (Dhal) + Crossed Talwar Sword (Clearly Visible!) */}
      <svg className="absolute top-[47%] left-1 w-28 h-28 opacity-85 drop-shadow-md" viewBox="0 0 120 120" fill="none">
        <defs>
          <radialGradient id="mhShieldBody" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="55%" stopColor="#5C220B" />
            <stop offset="100%" stopColor="#2B0E04" />
          </radialGradient>
          <linearGradient id="mhSwordSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="mhShieldGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>
        {/* Crossed Talwar Sword behind Shield */}
        <g transform="rotate(-38 60 60)">
          <path d="M24 58 Q68 50, 114 40 Q108 52, 68 62 L24 66 Z" fill="url(#mhSwordSteel)" stroke="#334155" strokeWidth="1.2" />
          <rect x="6" y="57" width="18" height="8" rx="3" fill="#7C2D12" stroke="#FBBF24" strokeWidth="1" />
          <line x1="24" y1="48" x2="24" y2="74" stroke="url(#mhShieldGold)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="5" cy="61" r="5" fill="url(#mhShieldGold)" />
        </g>
        {/* Round Maratha Shield (Dhal) */}
        <circle cx="58" cy="60" r="28" fill="url(#mhShieldBody)" stroke="url(#mhShieldGold)" strokeWidth="4" />
        <circle cx="58" cy="60" r="21" fill="none" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.7" />
        {/* Four Traditional Brass Bosses (Phul) */}
        <circle cx="48" cy="50" r="4.5" fill="url(#mhShieldGold)" stroke="#451A03" strokeWidth="0.9" />
        <circle cx="68" cy="50" r="4.5" fill="url(#mhShieldGold)" stroke="#451A03" strokeWidth="0.9" />
        <circle cx="48" cy="70" r="4.5" fill="url(#mhShieldGold)" stroke="#451A03" strokeWidth="0.9" />
        <circle cx="68" cy="70" r="4.5" fill="url(#mhShieldGold)" stroke="#451A03" strokeWidth="0.9" />
        {/* Center Crescent Accent */}
        <circle cx="58" cy="60" r="3" fill="#FDE047" />
      </svg>

      {/* Mid-Right Second Curved Maratha Talwar Sword (Open Visibility!) */}
      <svg className="absolute top-[48%] right-1 w-28 h-24 opacity-80 rotate-12 drop-shadow-md" viewBox="0 0 180 72" fill="none">
        <defs>
          <linearGradient id="mhBladeR" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="mhHiltR" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        <path d="M44 38 Q112 46, 174 12 Q168 26, 134 44 Q90 60, 44 50 Z" fill="url(#mhBladeR)" stroke="#334155" strokeWidth="1.2" />
        <path d="M52 42 Q112 46, 158 22" stroke="#475569" strokeWidth="1.3" opacity="0.65" />
        <path d="M42 26 V58 M42 26 Q22 22, 16 36" stroke="url(#mhHiltR)" strokeWidth="4" strokeLinecap="round" />
        <rect x="18" y="34" width="24" height="12" rx="4" fill="#7C2D12" stroke="#FBBF24" strokeWidth="1.1" />
        <ellipse cx="14" cy="40" rx="5.5" ry="10.5" fill="url(#mhHiltR)" stroke="#78350F" strokeWidth="1.1" />
      </svg>

      {/* Drifting Marigold Petals */}
      {['#F97316', '#FACC15', '#EA580C', '#FB923C', '#FDE047', '#F97316'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-82"
          style={{
            left: `${8 + idx * 16}%`,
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
