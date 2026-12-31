import React from 'react';

/**
 * Janmashtami:
 * - Detailed iridescent peacock feathers (mor pankh) arching gracefully into top corners
 * - Tilted golden Bansuri (flute) in bottom-left corner with floating musical notes
 * - Swinging Dahi Handi pot in top-right edge
 */
export const JanmashtamiScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top-Left Detailed Peacock Feather */}
      <svg
        className="absolute top-2 -left-3 w-28 h-40 opacity-85 origin-top-left"
        style={{ animation: 'festSwayGentle 4.5s ease-in-out infinite' }}
        viewBox="0 0 110 160"
        fill="none"
      >
        {/* Stem */}
        <path d="M12 10 Q48 62, 62 128" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" />
        {/* Feather barbs */}
        <ellipse cx="52" cy="78" rx="28" ry="44" transform="rotate(-18 52 78)" fill="#10B981" opacity="0.5" />
        <ellipse cx="52" cy="78" rx="22" ry="34" transform="rotate(-18 52 78)" fill="#06B6D4" opacity="0.55" />
        {/* Eye Spot */}
        <ellipse cx="58" cy="92" rx="15" ry="20" transform="rotate(-18 58 92)" fill="#FBBF24" />
        <ellipse cx="58" cy="92" rx="11" ry="15" transform="rotate(-18 58 92)" fill="#1D4ED8" />
        <ellipse cx="58" cy="94" rx="6.5" ry="9" transform="rotate(-18 58 94)" fill="#0F172A" />
        <circle cx="56" cy="90" r="2" fill="#FFFFFF" opacity="0.9" />
      </svg>

      {/* Top-Right Swinging Dahi Handi Pot */}
      <div
        className="absolute top-0 right-5 origin-top opacity-80"
        style={{ animation: 'festSway 3.4s ease-in-out infinite' }}
      >
        <div className="w-[1.5px] h-10 bg-amber-700 mx-auto" />
        <svg width="42" height="38" viewBox="0 0 48 44">
          <ellipse cx="24" cy="26" rx="18" ry="14" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.5" />
          <ellipse cx="24" cy="14" rx="10" ry="4" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.5" />
          {/* Overflowing Makhan (Butter) */}
          <path d="M16 14 Q24 6, 32 14 Q36 20, 28 19 Q24 23, 20 18 Q14 20, 16 14 Z" fill="#FFFFFF" />
          {/* Decorative stripes */}
          <path d="M9 26 Q24 34, 39 26" stroke="#FBBF24" strokeWidth="2" fill="none" />
        </svg>
      </div>

      {/* Bottom-Left Tilted Golden Bansuri (Flute) */}
      <svg className="absolute bottom-4 left-2 w-40 h-16 opacity-75 -rotate-12" viewBox="0 0 180 48" fill="none">
        <rect x="10" y="18" width="160" height="12" rx="6" fill="url(#fluteGold)" stroke="#92400E" strokeWidth="1.5" />
        <defs>
          <linearGradient id="fluteGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        {/* Flute Holes */}
        {[46, 66, 86, 106, 126, 146].map((x) => (
          <circle key={x} cx={x} cy="24" r="3" fill="#451A03" />
        ))}
        {/* Tied Peacock ribbon */}
        <path d="M30 18 Q26 6, 16 8" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
      </svg>

      {/* Floating Musical Notes from Bansuri */}
      {['♪', '♫', '♪', '♬'].map((note, i) => (
        <span
          key={i}
          className="absolute bottom-14 font-black text-amber-600/75 text-lg"
          style={{
            left: `${18 + i * 16}%`,
            animation: `festFloatUp ${8 + i * 1.4}s ease-in-out ${-i * 2.2}s infinite`,
          }}
        >
          {note}
        </span>
      ))}
    </div>
  );
};
