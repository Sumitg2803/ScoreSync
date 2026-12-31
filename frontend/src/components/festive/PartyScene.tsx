import React from 'react';

/**
 * Party Mode Theme (Room-Only Host Override):
 * - Real spinning faceted mirror Disco Ball hanging from top center shooting light beams
 * - Sweeping neon laser cones
 * - Animated audio equalizer bars pulsing rhythmically along the bottom edge
 */
export const PartyScene: React.FC = () => {
  const eqColors = ['#E879F9', '#22D3EE', '#FACC15', '#F43F5E', '#A855F7', '#22D3EE', '#E879F9', '#FACC15', '#F43F5E', '#A855F7', '#22D3EE', '#E879F9'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Sweeping Neon Laser Cones */}
      <div
        className="absolute -top-6 -left-10 w-36 h-96 bg-gradient-to-b from-fuchsia-500/35 via-purple-500/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepL 3.8s ease-in-out infinite' }}
      />
      <div
        className="absolute -top-6 -right-10 w-36 h-96 bg-gradient-to-b from-cyan-400/35 via-blue-500/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepR 4.2s ease-in-out infinite' }}
      />

      {/* Hanging Spinning Faceted Mirror Disco Ball (Top Center) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-85">
        <div className="w-[2px] h-8 bg-slate-300/70" />
        <svg className="w-16 h-16 drop-shadow-[0_0_24px_rgba(232,121,249,0.75)]" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.5" />
          {/* Mirror Grid Lines */}
          <ellipse cx="32" cy="32" rx="18" ry="28" fill="none" stroke="#94A3B8" strokeWidth="1" />
          <ellipse cx="32" cy="32" rx="8" ry="28" fill="none" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="4" y1="32" x2="60" y2="32" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="8" y1="20" x2="56" y2="20" stroke="#94A3B8" strokeWidth="1" />
          <line x1="8" y1="44" x2="56" y2="44" stroke="#94A3B8" strokeWidth="1" />
          {/* Gleaming Specular Mirror Tiles */}
          <rect x="20" y="20" width="6" height="6" fill="#FFFFFF" opacity="0.9" style={{ animation: 'festFlicker 0.9s infinite' }} />
          <rect x="36" y="14" width="6" height="6" fill="#22D3EE" opacity="0.9" style={{ animation: 'festFlicker 1.1s 0.2s infinite' }} />
          <rect x="28" y="34" width="6" height="6" fill="#E879F9" opacity="0.9" style={{ animation: 'festFlicker 0.8s 0.4s infinite' }} />
          <rect x="42" y="36" width="6" height="6" fill="#FACC15" opacity="0.9" style={{ animation: 'festFlicker 1.2s 0.1s infinite' }} />
        </svg>
      </div>

      {/* Bottom Animated Audio Equalizer Bars */}
      <div className="absolute bottom-0 left-0 right-0 h-14 flex items-end justify-around px-3 gap-1.5 opacity-60">
        {eqColors.map((c, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-full origin-bottom"
            style={{
              height: `${28 + (idx % 3) * 14}px`,
              background: `linear-gradient(to top, ${c}, transparent)`,
              animation: `festEqPulse ${0.6 + (idx % 4) * 0.22}s ease-in-out ${-idx * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
