import React from 'react';

/**
 * Cricket / Sports Fever:
 * - Sweeping angled stadium floodlight beams from top corners
 * - Detailed cricket stumps & bails tucked at bottom-right
 * - Spinning red leather cricket ball with white seam streaking across
 */
export const CricketFeverScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Sweeping Stadium Floodlight Beams */}
      <div
        className="absolute -top-10 -left-16 w-40 h-96 bg-gradient-to-b from-cyan-200/30 via-cyan-300/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepL 6s ease-in-out infinite' }}
      />
      <div
        className="absolute -top-10 -right-16 w-40 h-96 bg-gradient-to-b from-amber-200/25 via-cyan-300/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepR 7s ease-in-out infinite' }}
      />

      {/* Subtle Pitch & Boundary Arc Watermark */}
      <svg className="absolute bottom-0 left-0 w-full h-36 opacity-20" viewBox="0 0 420 140" preserveAspectRatio="none">
        <path d="M0 140 Q210 20, 420 140" fill="none" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 6" />
        <ellipse cx="210" cy="136" rx="140" ry="30" fill="#16A34A" opacity="0.3" />
      </svg>

      {/* Spinning Red Leather Cricket Ball with White Seam */}
      <div
        className="absolute top-[28%] left-0 opacity-80"
        style={{ animation: 'festCricketBall 6.5s ease-in-out infinite' }}
      >
        <svg width="34" height="34" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <path d="M6 12 Q18 18, 30 24" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 2" fill="none" />
          <path d="M8 9 Q18 15, 31 20" stroke="#FEE2E2" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        </svg>
      </div>

      {/* Detailed Cricket Stumps & Bails (bottom-right) */}
      <svg className="absolute bottom-1 right-4 w-20 h-28 opacity-75" viewBox="0 0 80 112" fill="none">
        <rect x="18" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        <rect x="36" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        <rect x="54" y="24" width="8" height="84" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
        {/* Bails */}
        <rect x="18" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
        <rect x="41" y="18" width="21" height="5" rx="2" fill="#F59E0B" />
      </svg>
    </div>
  );
};
