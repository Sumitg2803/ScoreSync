import React from 'react';

/**
 * Janmashtami — Krishna-Inspired Divine Beauty:
 * - Intricately layered iridescent peacock feathers (mor pankh) with delicate barbules & shimmering eye-spot
 * - Swinging earthen Dahi Handi (matki) hung from knotted ropes with overflowing glossy makhan
 * - Carved golden Bansuri flute wrapped in peacock silk ribbon with floating musical notes
 */
export const JanmashtamiScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="jmFlute" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <radialGradient id="jmEye" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="45%" stopColor="#1D4ED8" />
            <stop offset="75%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#FBBF24" />
          </radialGradient>
        </defs>
      </svg>

      {/* Top-Left Detailed Iridescent Peacock Feather (Mor Pankh) */}
      <svg
        className="absolute top-1 -left-3 w-32 h-44 opacity-90 origin-top-left"
        style={{ animation: 'festSwayGentle 4.6s ease-in-out infinite' }}
        viewBox="0 0 120 170"
        fill="none"
      >
        {/* Central Rachis Stem */}
        <path d="M10 8 Q50 66, 68 142" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" />
        {/* Delicate Fanning Barbules */}
        <ellipse cx="56" cy="84" rx="34" ry="50" transform="rotate(-18 56 84)" fill="#10B981" opacity="0.45" />
        <ellipse cx="56" cy="84" rx="27" ry="40" transform="rotate(-18 56 84)" fill="#06B6D4" opacity="0.5" />
        <ellipse cx="56" cy="84" rx="19" ry="30" transform="rotate(-18 56 84)" fill="#0EA5E9" opacity="0.45" />
        {/* Iridescent Eye-Spot */}
        <ellipse cx="62" cy="96" rx="17" ry="23" transform="rotate(-18 62 96)" fill="#FBBF24" />
        <ellipse cx="62" cy="96" rx="13" ry="18" transform="rotate(-18 62 96)" fill="url(#jmEye)" />
        <ellipse cx="62" cy="98" rx="6.5" ry="9" transform="rotate(-18 62 98)" fill="#0F172A" />
        <circle cx="59" cy="93" r="2.2" fill="#FFFFFF" opacity="0.92" />
      </svg>

      {/* Top-Right Swinging Earthen Dahi Handi (Matki) */}
      <div
        className="absolute top-0 right-5 origin-top opacity-88"
        style={{ animation: 'festSway 3.5s ease-in-out infinite' }}
      >
        <div className="w-[2px] h-10 bg-amber-800 mx-auto" />
        <svg width="48" height="44" viewBox="0 0 54 48">
          {/* Hanging knot ropes */}
          <line x1="27" y1="0" x2="14" y2="18" stroke="#92400E" strokeWidth="1.4" />
          <line x1="27" y1="0" x2="40" y2="18" stroke="#92400E" strokeWidth="1.4" />
          {/* Clay Matki Pot */}
          <ellipse cx="27" cy="29" rx="20" ry="15" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.5" />
          <ellipse cx="27" cy="15" rx="11" ry="4.5" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.5" />
          {/* Overflowing Makhan (Butter) */}
          <path d="M18 15 Q27 6, 36 15 Q42 22, 32 21 Q27 26, 22 20 Q14 22, 18 15 Z" fill="#FFFFFF" />
          <path d="M10 29 Q27 38, 44 29" stroke="#FBBF24" strokeWidth="2.2" fill="none" />
          <circle cx="20" cy="31" r="1.8" fill="#FEF08A" />
          <circle cx="34" cy="31" r="1.8" fill="#FEF08A" />
        </svg>
      </div>

      {/* Bottom-Left Detailed Carved Golden Bansuri (Flute) */}
      <svg className="absolute bottom-4 left-2 w-44 h-18 opacity-85 -rotate-12 drop-shadow-sm" viewBox="0 0 190 52" fill="none">
        <rect x="10" y="20" width="168" height="12" rx="6" fill="url(#jmFlute)" stroke="#92400E" strokeWidth="1.5" />
        {/* Silk binding bands */}
        <rect x="28" y="20" width="4" height="12" fill="#10B981" />
        <rect x="158" y="20" width="4" height="12" fill="#1D4ED8" />
        {/* Holes */}
        {[48, 68, 88, 108, 128, 146].map((x) => (
          <circle key={x} cx={x} cy="26" r="3" fill="#451A03" />
        ))}
        {/* Trailing Peacock Ribbon */}
        <path d="M30 20 Q22 6, 10 10" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
      </svg>

      {/* Floating Musical Notes from Bansuri */}
      {['♪', '♫', '♪', '♬'].map((note, i) => (
        <span
          key={i}
          className="absolute bottom-14 font-black text-amber-600/80 text-lg"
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
