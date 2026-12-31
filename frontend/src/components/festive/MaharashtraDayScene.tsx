import React from 'react';

/**
 * Maharashtra Day (May 1 — Majestic Maratha Heritage Showcase):
 * - Layered Sahyadri mountain range + drifting soft clouds + golden morning sunbeams
 * - Detailed Raigad-inspired Maratha fort (masonry ramparts, merlons, bastions, watchtower & Nagarkhana gateway)
 * - 3 realistic wind-rippling Bhagwa Zenda saffron flags with moving silk folds & highlights at independent speeds
 * - Detailed metallic Maratha Talwar sword with fuller groove, brass guard & moving specular sheen
 * - Historically recognisable metallic Wagh Nakh (iron crossbar, finger rings, 4 forged curved claws)
 * - Drifting marigold petals
 */
export const MaharashtraDayScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="mhSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="35%" stopColor="#94A3B8" />
            <stop offset="65%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="mhBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id="mhBhagwaSilk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="28%" stopColor="#F97316">
              <animate attributeName="offset" values="0.16;0.5;0.16" dur="2.5s" repeatCount="indefinite" />
            </stop>
            <stop offset="56%" stopColor="#C2410C">
              <animate attributeName="offset" values="0.4;0.78;0.4" dur="2.5s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
          <linearGradient id="mhStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A86B43" />
            <stop offset="100%" stopColor="#5C2E14" />
          </linearGradient>
        </defs>
      </svg>

      {/* Shifting Golden Morning Sun Glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-52 rounded-full bg-amber-400/32 blur-3xl" />

      {/* Drifting Sahyadri Clouds */}
      <svg
        className="absolute top-16 left-0 w-36 h-12 opacity-45"
        style={{ animation: 'festCloudDrift 36s linear infinite' }}
        viewBox="0 0 140 48"
        fill="#FFFFFF"
      >
        <path d="M18 38 H118 A16 16 0 0 0 112 12 A24 24 0 0 0 68 8 A20 20 0 0 0 28 18 A14 14 0 0 0 18 38 Z" />
      </svg>

      {/* Top-Left Grand Realistic Wind-Rippling Bhagwa Zenda */}
      <svg className="absolute top-0 left-0 w-48 h-40 opacity-95 drop-shadow-[0_6px_12px_rgba(124,45,18,0.25)]" viewBox="0 0 190 150" fill="none">
        {/* Brass-topped Pole */}
        <rect x="10" y="6" width="5.5" height="144" rx="2.5" fill="url(#mhBrass)" stroke="#451A03" strokeWidth="0.6" />
        <path d="M12.75 0 L17 9 L12.75 11 L8.5 9 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="0.8" />
        {/* Silk Tie Cord */}
        <line x1="15" y1="22" x2="18" y2="22" stroke="#78350F" strokeWidth="2" />
        <line x1="15" y1="64" x2="18" y2="64" stroke="#78350F" strokeWidth="2" />

        {/* Rippling Twin-Swallowtail Cloth */}
        <path fill="url(#mhBhagwaSilk)" stroke="#7C2D12" strokeWidth="1" strokeLinejoin="round">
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
        {/* Specular Fold Highlights */}
        <path stroke="#FED7AA" strokeWidth="1.6" opacity="0.6" fill="none">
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
        {/* Deep Cloth Shadow Fold */}
        <path stroke="#7C2D12" strokeWidth="2.2" opacity="0.28" fill="none">
          <animate
            attributeName="d"
            dur="2.5s"
            repeatCount="indefinite"
            values="
              M22 52 C56 44, 84 58, 120 50;
              M22 52 C56 60, 84 42, 120 54;
              M22 52 C56 44, 84 58, 120 50
            "
          />
        </path>
      </svg>

      {/* Historically Recognisable Metallic Wagh Nakh (Top-Right) */}
      <svg className="absolute top-6 right-3 w-24 h-24 opacity-[0.42] drop-shadow-sm" viewBox="0 0 120 110" fill="none">
        {/* Iron Grip Crossbar */}
        <rect x="18" y="54" width="84" height="14" rx="5" fill="url(#mhSteel)" stroke="#334155" strokeWidth="1.4" />
        {/* End Finger Rings */}
        <circle cx="16" cy="61" r="10" fill="none" stroke="url(#mhSteel)" strokeWidth="4.5" />
        <circle cx="104" cy="61" r="10" fill="none" stroke="url(#mhSteel)" strokeWidth="4.5" />
        {/* Four Forged Curved Steel Claws with ridge bevel */}
        {[34, 50, 66, 82].map((x, idx) => (
          <g key={idx}>
            <path
              d={`M${x - 4} 54 C${x - 8} 34, ${x - 2} 14, ${x + 12} 8 C${x + 4} 20, ${x + 8} 36, ${x + 6} 54 Z`}
              fill="url(#mhSteel)"
              stroke="#1E293B"
              strokeWidth="1.1"
            />
            <path d={`M${x} 52 C${x - 3} 34, ${x + 1} 19, ${x + 9} 12`} stroke="#FFFFFF" strokeWidth="0.9" opacity="0.65" />
          </g>
        ))}
        {/* Brass rivets */}
        <circle cx="30" cy="61" r="2" fill="#D97706" />
        <circle cx="90" cy="61" r="2" fill="#D97706" />
      </svg>

      {/* Detailed Metallic Maratha Talwar Sword (Left Mid-Horizon) */}
      <svg
        className="absolute bottom-[112px] left-2 w-40 h-20 opacity-75 -rotate-12 drop-shadow-md"
        viewBox="0 0 200 70"
        fill="none"
      >
        {/* Curved Steel Blade */}
        <path
          d="M46 38 Q120 44, 194 12 Q188 24, 146 42 Q96 58, 46 50 Z"
          fill="url(#mhSteel)"
          stroke="#334155"
          strokeWidth="1.2"
        />
        {/* Fuller Groove */}
        <path d="M56 42 Q122 44, 174 22" stroke="#64748B" strokeWidth="1.4" opacity="0.7" />
        {/* Brass Crossguard & Knuckle Bow */}
        <path d="M44 26 V58 M44 26 Q24 22, 16 36" stroke="url(#mhBrass)" strokeWidth="4" strokeLinecap="round" />
        {/* Grip */}
        <rect x="18" y="34" width="26" height="12" rx="4" fill="#7C2D12" stroke="#FBBF24" strokeWidth="1.2" />
        <line x1="24" y1="34" x2="24" y2="46" stroke="#FBBF24" strokeWidth="1.2" />
        <line x1="32" y1="34" x2="32" y2="46" stroke="#FBBF24" strokeWidth="1.2" />
        {/* Traditional Disc Pommel */}
        <ellipse cx="14" cy="40" rx="6" ry="11" fill="url(#mhBrass)" stroke="#78350F" strokeWidth="1.2" />
      </svg>

      {/* Layered Sahyadri Mountain Range & Detailed Maratha Fort Horizon */}
      <svg className="absolute bottom-0 left-0 w-full h-40 opacity-95" viewBox="0 0 420 160" preserveAspectRatio="none">
        {/* Far hazy peaks */}
        <path d="M0 160 V106 L58 70 L122 98 L196 58 L280 96 L354 64 L420 90 V160 Z" fill="#FED7AA" opacity="0.75" />
        {/* Mid Sahyadri ridges */}
        <path d="M0 160 V118 L76 86 L154 114 L236 78 L322 108 L420 82 V160 Z" fill="#FDBA74" opacity="0.75" />

        {/* Detailed Fort Masonry Ramparts & Watchtowers */}
        <path
          d="M0 160 V120 H34 V98 H50 V108 H66 V98 H82 V120 H126 V88 H142 V98 H158 V88 H174 V98 H190 V88 H206 V120 H252 V76 H270 V86 H288 V76 H306 V120 H344 V102 H360 V110 H376 V102 H392 V120 H420 V160 Z"
          fill="url(#mhStone)"
          stroke="#431407"
          strokeWidth="1"
        />
        {/* Masonry Block Texture Lines */}
        <path d="M126 106 H206 M126 122 H206 M252 94 H306 M252 110 H306 M0 136 H420 M0 148 H420" stroke="#431407" strokeWidth="0.9" opacity="0.35" />
        {/* Watchtower slits */}
        <rect x="275" y="90" width="5" height="10" rx="2" fill="#270D04" />
        <rect x="54" y="110" width="4" height="8" rx="1.5" fill="#270D04" />
        {/* Grand Arched Nagarkhana Fort Gateway */}
        <path d="M154 160 V128 A12 14 0 0 1 178 128 V160 Z" fill="#2E0F05" stroke="#431407" strokeWidth="1.5" />

        {/* Bastion Flag 1 (slower ripple) */}
        <g transform="translate(58, 98)">
          <line x1="0" y1="0" x2="0" y2="-30" stroke="#431407" strokeWidth="2.2" />
          <path fill="#F97316" stroke="#9A3412" strokeWidth="0.6">
            <animate
              attributeName="d"
              dur="2.8s"
              repeatCount="indefinite"
              values="
                M0 -30 Q14 -34, 30 -22 L18 -15 L28 -8 Q14 -4, 0 -8 Z;
                M0 -30 Q14 -22, 28 -18 L16 -12 L26 -4 Q14 -10, 0 -8 Z;
                M0 -30 Q14 -34, 30 -22 L18 -15 L28 -8 Q14 -4, 0 -8 Z
              "
            />
          </path>
        </g>

        {/* Bastion Flag 2 (faster wind on higher watchtower) */}
        <g transform="translate(279, 76)">
          <line x1="0" y1="0" x2="0" y2="-36" stroke="#431407" strokeWidth="2.4" />
          <path fill="#EA580C" stroke="#7C2D12" strokeWidth="0.6">
            <animate
              attributeName="d"
              dur="2.0s"
              repeatCount="indefinite"
              values="
                M0 -36 Q16 -41, 36 -26 L20 -17 L32 -9 Q16 -4, 0 -10 Z;
                M0 -36 Q16 -26, 34 -20 L18 -14 L30 -4 Q16 -12, 0 -10 Z;
                M0 -36 Q16 -41, 36 -26 L20 -17 L32 -9 Q16 -4, 0 -10 Z
              "
            />
          </path>
        </g>
      </svg>

      {/* Drifting Marigold Petals */}
      {['#F97316', '#FACC15', '#EA580C', '#FB923C', '#FDE047', '#F97316'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-80"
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
