import React from 'react';

/**
 * Cricket / Sports Fever — Grand International Stadium Spectacle:
 * - Twin Stadium Floodlight Towers with glowing lens arrays & sweeping volumetric beams
 * - Tiered stadium bowl & subtle crowd silhouettes along horizon
 * - Golden championship trophy watermark with metallic sheen
 * - 22-yard pitch, creases & boundary rope
 * - Detailed English-willow cricket bat (bottom-left) & wooden stumps + bails (bottom-right)
 * - Spinning red leather cricket ball with raised white seam streaking across
 * - Camera-flash crowd bursts & champion confetti
 */
export const CricketFeverScene: React.FC = () => {
  const confetti = ['#FACC15', '#06B6D4', '#22C55E', '#FFFFFF', '#F97316'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="crGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="crWillow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
      </svg>

      {/* Sweeping Stadium Floodlight Volumetric Beams */}
      <div
        className="absolute top-6 -left-14 w-44 h-[430px] bg-gradient-to-b from-cyan-100/35 via-cyan-300/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepL 5.6s ease-in-out infinite' }}
      />
      <div
        className="absolute top-6 -right-14 w-44 h-[430px] bg-gradient-to-b from-amber-100/30 via-cyan-200/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepR 6.4s ease-in-out infinite' }}
      />

      {/* Floodlight Towers */}
      {[
        { cls: 'top-1 left-1', flip: '', stroke: '#38BDF8' },
        { cls: 'top-1 right-1', flip: '-scale-x-100', stroke: '#FBBF24' },
      ].map((t, i) => (
        <svg key={i} className={`absolute ${t.cls} ${t.flip} w-14 h-16 opacity-88`} viewBox="0 0 56 64" fill="none">
          <rect x="6" y="4" width="38" height="20" rx="3" fill="#0F172A" stroke={t.stroke} strokeWidth="1.5" />
          {[12, 22, 32].map((x) => (
            <React.Fragment key={x}>
              <circle cx={x} cy="10" r="2.7" fill="#E0F2FE" />
              <circle cx={x} cy="18" r="2.7" fill="#FEF08A" />
            </React.Fragment>
          ))}
          <line x1="25" y1="24" x2="18" y2="62" stroke="#475569" strokeWidth="3" />
        </svg>
      ))}

      {/* Golden Championship Trophy Watermark */}
      <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 opacity-[0.13]" viewBox="0 0 120 120" fill="url(#crGold)">
        <path d="M36 18 H84 V44 C84 62, 72 72, 60 72 C48 72, 36 62, 36 44 Z" />
        <path d="M36 24 H22 C22 42, 28 48, 36 48" fill="none" stroke="#FACC15" strokeWidth="6" />
        <path d="M84 24 H98 C98 42, 92 48, 84 48" fill="none" stroke="#FACC15" strokeWidth="6" />
        <rect x="54" y="72" width="12" height="20" />
        <rect x="38" y="92" width="44" height="10" rx="3" />
      </svg>

      {/* Tiered Stadium Bowl, Crowd & Pitch Boundary Arc */}
      <svg className="absolute bottom-0 left-0 w-full h-40 opacity-35" viewBox="0 0 420 160" preserveAspectRatio="none">
        {/* Stadium bowl & crowd silhouette */}
        <path d="M0 100 Q210 66, 420 100 V160 H0 Z" fill="#0F172A" opacity="0.6" />
        <path d="M0 160 Q210 26, 420 160" fill="none" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 6" />
        <ellipse cx="210" cy="154" rx="150" ry="32" fill="#16A34A" opacity="0.5" />
        {/* 22-yard pitch */}
        <polygon points="184,160 198,108 222,108 236,160" fill="#FEF3C7" opacity="0.38" />
        <line x1="196" y1="116" x2="224" y2="116" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
      </svg>

      {/* Camera-Flash Crowd Pops */}
      {[
        { top: '26%', left: '16%', d: '0s' },
        { top: '42%', right: '14%', d: '1.1s' },
        { top: '66%', left: '22%', d: '2.2s' },
      ].map((f, i) => (
        <span
          key={i}
          className="absolute w-3 h-3 rounded-full bg-white shadow-[0_0_18px_#FFFFFF]"
          style={{ top: f.top, left: f.left, right: f.right, animation: `festGlint 3s ease-in-out ${f.d} infinite` }}
        />
      ))}

      {/* Spinning Red Leather Cricket Ball with Raised White Seam */}
      <div className="absolute top-[26%] left-0 opacity-92" style={{ animation: 'festCricketBall 6s ease-in-out infinite' }}>
        <svg width="36" height="36" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <ellipse cx="13" cy="11" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.3" transform="rotate(-25 13 11)" />
          <path d="M6 12 Q18 18, 30 24" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
          <path d="M8 9 Q18 15, 31 20" stroke="#FEE2E2" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        </svg>
      </div>

      {/* Detailed English-Willow Cricket Bat (Bottom-Left) */}
      <svg className="absolute bottom-2 left-3 w-20 h-28 opacity-85 -rotate-12" viewBox="0 0 64 112" fill="none">
        <rect x="27" y="4" width="10" height="30" rx="4" fill="#06B6D4" stroke="#0E7490" strokeWidth="1.2" />
        <line x1="27" y1="11" x2="37" y2="11" stroke="#0F172A" strokeWidth="2" />
        <line x1="27" y1="19" x2="37" y2="19" stroke="#0F172A" strokeWidth="2" />
        <path d="M18 36 Q32 30, 46 36 L44 102 Q32 108, 20 102 Z" fill="url(#crWillow)" stroke="#B45309" strokeWidth="1.8" />
        <line x1="32" y1="34" x2="32" y2="100" stroke="#D97706" strokeWidth="1.5" opacity="0.65" />
      </svg>

      {/* Wooden Cricket Stumps & Bails (Bottom-Right) */}
      <svg className="absolute bottom-1 right-4 w-20 h-28 opacity-85" viewBox="0 0 80 112" fill="none">
        <rect x="18" y="24" width="8" height="84" rx="2" fill="url(#crGold)" stroke="#A16207" strokeWidth="1.2" />
        <rect x="36" y="24" width="8" height="84" rx="2" fill="url(#crGold)" stroke="#A16207" strokeWidth="1.2" />
        <rect x="54" y="24" width="8" height="84" rx="2" fill="url(#crGold)" stroke="#A16207" strokeWidth="1.2" />
        <rect x="18" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
        <rect x="41" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
      </svg>

      {/* Falling Champion Gold & Cyan Confetti */}
      {confetti.map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-xs opacity-78"
          style={{
            left: `${12 + idx * 19}%`,
            width: 8,
            height: 5,
            backgroundColor: c,
            animation: `festFallDown ${7 + idx * 1.4}s linear ${-idx * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
