import React from 'react';

/**
 * Cricket / Sports Fever (Enhanced Stadium Edition):
 * - Detailed Stadium Floodlight Towers at top-left & top-right with sweeping light beams
 * - Shining Golden Trophy watermark behind center
 * - Detailed Cricket Bat + crossed bat & ball emblem at bottom-left
 * - Detailed Stumps & Bails at bottom-right
 * - Spinning Red Leather Cricket Ball with white seam streaking across
 * - Rising golden champion confetti sparkles + crowd camera flashes
 */
export const CricketFeverScene: React.FC = () => {
  const confettiColors = ['#FACC15', '#06B6D4', '#22C55E', '#FFFFFF', '#F97316'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Stadium Floodlight Towers + Sweeping Beams */}
      <div
        className="absolute top-6 -left-12 w-44 h-[420px] bg-gradient-to-b from-cyan-100/35 via-cyan-300/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepL 5.5s ease-in-out infinite' }}
      />
      <div
        className="absolute top-6 -right-12 w-44 h-[420px] bg-gradient-to-b from-amber-100/30 via-cyan-200/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepR 6.2s ease-in-out infinite' }}
      />
      {/* Floodlight Tower Left */}
      <svg className="absolute top-1 left-1 w-14 h-16 opacity-80" viewBox="0 0 56 64" fill="none">
        <rect x="6" y="4" width="38" height="20" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        {[12, 22, 32].map((x) => (
          <React.Fragment key={x}>
            <circle cx={x} cy="10" r="2.6" fill="#E0F2FE" />
            <circle cx={x} cy="18" r="2.6" fill="#FEF08A" />
          </React.Fragment>
        ))}
        <line x1="25" y1="24" x2="18" y2="62" stroke="#475569" strokeWidth="3" />
      </svg>
      {/* Floodlight Tower Right */}
      <svg className="absolute top-1 right-1 w-14 h-16 opacity-80 -scale-x-100" viewBox="0 0 56 64" fill="none">
        <rect x="6" y="4" width="38" height="20" rx="3" fill="#0F172A" stroke="#FBBF24" strokeWidth="1.5" />
        {[12, 22, 32].map((x) => (
          <React.Fragment key={x}>
            <circle cx={x} cy="10" r="2.6" fill="#FEF08A" />
            <circle cx={x} cy="18" r="2.6" fill="#E0F2FE" />
          </React.Fragment>
        ))}
        <line x1="25" y1="24" x2="18" y2="62" stroke="#475569" strokeWidth="3" />
      </svg>

      {/* Shining Golden Trophy Watermark (center) */}
      <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 opacity-[0.11]" viewBox="0 0 120 120" fill="#FACC15">
        <path d="M36 18 H84 V44 C84 62, 72 72, 60 72 C48 72, 36 62, 36 44 Z" />
        <path d="M36 24 H22 C22 42, 28 48, 36 48" fill="none" stroke="#FACC15" strokeWidth="6" />
        <path d="M84 24 H98 C98 42, 92 48, 84 48" fill="none" stroke="#FACC15" strokeWidth="6" />
        <rect x="54" y="72" width="12" height="20" />
        <rect x="38" y="92" width="44" height="10" rx="3" />
      </svg>

      {/* Stadium Boundary Arc + Pitch */}
      <svg className="absolute bottom-0 left-0 w-full h-36 opacity-30" viewBox="0 0 420 140" preserveAspectRatio="none">
        <path d="M0 140 Q210 18, 420 140" fill="none" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 6" />
        <ellipse cx="210" cy="136" rx="145" ry="30" fill="#16A34A" opacity="0.45" />
        <polygon points="184,140 198,96 222,96 236,140" fill="#FEF3C7" opacity="0.35" />
      </svg>

      {/* Camera-flash Crowd Sparkle Pops */}
      {[
        { top: '26%', left: '16%', d: '0s' },
        { top: '42%', right: '14%', d: '1.1s' },
        { top: '64%', left: '22%', d: '2.2s' },
      ].map((f, i) => (
        <span
          key={i}
          className="absolute w-3 h-3 rounded-full bg-white shadow-[0_0_16px_#FFFFFF]"
          style={{
            top: f.top,
            left: f.left,
            right: f.right,
            animation: `festGlint 3s ease-in-out ${f.d} infinite`,
          }}
        />
      ))}

      {/* Spinning Red Leather Cricket Ball with White Seam */}
      <div
        className="absolute top-[26%] left-0 opacity-90"
        style={{ animation: 'festCricketBall 6s ease-in-out infinite' }}
      >
        <svg width="36" height="36" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <path d="M6 12 Q18 18, 30 24" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
          <path d="M8 9 Q18 15, 31 20" stroke="#FEE2E2" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        </svg>
      </div>

      {/* Detailed Wooden Cricket Bat (bottom-left) */}
      <svg className="absolute bottom-2 left-3 w-20 h-28 opacity-80 -rotate-12" viewBox="0 0 64 112" fill="none">
        {/* Handle & Grip */}
        <rect x="27" y="4" width="10" height="30" rx="4" fill="#06B6D4" stroke="#0E7490" strokeWidth="1.2" />
        <line x1="27" y1="12" x2="37" y2="12" stroke="#0F172A" strokeWidth="2" />
        <line x1="27" y1="20" x2="37" y2="20" stroke="#0F172A" strokeWidth="2" />
        {/* Willow Blade */}
        <path d="M18 36 Q32 30, 46 36 L44 102 Q32 108, 20 102 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
        <line x1="32" y1="34" x2="32" y2="100" stroke="#D97706" strokeWidth="1.5" opacity="0.65" />
      </svg>

      {/* Detailed Cricket Stumps & Bails (bottom-right) */}
      <svg className="absolute bottom-1 right-4 w-20 h-28 opacity-80" viewBox="0 0 80 112" fill="none">
        <rect x="18" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        <rect x="36" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        <rect x="54" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        {/* Bails */}
        <rect x="18" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
        <rect x="41" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
      </svg>

      {/* Falling Champion Gold & Cyan Confetti */}
      {confettiColors.map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-xs opacity-75"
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
