import React from 'react';

/**
 * Party Mode Theme (Room-Only Host Override):
 * - Detailed faceted mirror Disco Ball hanging from top center with moving tile reflections
 * - Smoothly sweeping neon laser cones (calm, seizure-safe transitions)
 * - Rhythmic pulsing neon audio equalizer bars along the bottom horizon
 * - Metallic corner streamers & soft floating bokeh orbs
 */
export const PartyScene: React.FC = () => {
  const eqColors = ['#E879F9', '#22D3EE', '#FACC15', '#F43F5E', '#A855F7', '#22D3EE', '#E879F9', '#FACC15', '#F43F5E', '#A855F7', '#22D3EE', '#E879F9'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Calm Sweeping Neon Laser Cones */}
      <div
        className="absolute -top-6 -left-10 w-40 h-[410px] bg-gradient-to-b from-fuchsia-500/32 via-purple-500/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepL 4.4s ease-in-out infinite' }}
      />
      <div
        className="absolute -top-6 -right-10 w-40 h-[410px] bg-gradient-to-b from-cyan-400/32 via-blue-500/10 to-transparent origin-top blur-md"
        style={{ animation: 'festBeamSweepR 4.8s ease-in-out infinite' }}
      />

      {/* Soft Floating Club Bokeh Lights */}
      <div className="absolute top-[30%] left-[12%] w-16 h-16 rounded-full bg-fuchsia-500/15 blur-xl" />
      <div className="absolute top-[46%] right-[10%] w-20 h-20 rounded-full bg-cyan-400/15 blur-xl" />
      <div className="absolute top-[66%] left-[20%] w-14 h-14 rounded-full bg-amber-400/12 blur-xl" />

      {/* Metallic Corner Streamers */}
      <svg className="absolute top-0 left-0 w-20 h-32 opacity-70" viewBox="0 0 80 128" fill="none">
        <path d="M12 0 C28 24, -4 48, 22 76 C36 92, 10 110, 20 126" stroke="#E879F9" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <svg className="absolute top-0 right-0 w-20 h-32 opacity-70 -scale-x-100" viewBox="0 0 80 128" fill="none">
        <path d="M12 0 C28 24, -4 48, 22 76 C36 92, 10 110, 20 126" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
      </svg>

      {/* Detailed Faceted Mirror Disco Ball (Top Center) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-90">
        <div className="w-[2px] h-8 bg-slate-300/75" />
        <svg className="w-18 h-18 drop-shadow-[0_0_26px_rgba(232,121,249,0.72)]" viewBox="0 0 68 68">
          <defs>
            <radialGradient id="discoShade" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
          </defs>
          <circle cx="34" cy="34" r="29" fill="url(#discoShade)" stroke="#E2E8F0" strokeWidth="1.2" />
          <ellipse cx="34" cy="34" rx="19" ry="29" fill="none" stroke="#CBD5E1" strokeWidth="0.9" opacity="0.7" />
          <ellipse cx="34" cy="34" rx="9" ry="29" fill="none" stroke="#E2E8F0" strokeWidth="0.9" opacity="0.7" />
          <line x1="5" y1="34" x2="63" y2="34" stroke="#E2E8F0" strokeWidth="0.9" opacity="0.7" />
          <line x1="9" y1="21" x2="59" y2="21" stroke="#CBD5E1" strokeWidth="0.9" opacity="0.7" />
          <line x1="9" y1="47" x2="59" y2="47" stroke="#CBD5E1" strokeWidth="0.9" opacity="0.7" />
          {/* Gentle Mirror Glints (calm pace, non-strobing) */}
          <rect x="21" y="21" width="6" height="6" fill="#FFFFFF" opacity="0.88" style={{ animation: 'festFlicker 2.2s infinite' }} />
          <rect x="37" y="15" width="6" height="6" fill="#22D3EE" opacity="0.82" style={{ animation: 'festFlicker 2.6s 0.4s infinite' }} />
          <rect x="29" y="35" width="6" height="6" fill="#E879F9" opacity="0.82" style={{ animation: 'festFlicker 2.4s 0.8s infinite' }} />
          <rect x="43" y="37" width="6" height="6" fill="#FACC15" opacity="0.78" style={{ animation: 'festFlicker 2.8s 0.2s infinite' }} />
        </svg>
      </div>

      {/* Rhythmic Pulsing Neon Audio Equalizer Bars */}
      <div className="absolute bottom-0 left-0 right-0 h-16 flex items-end justify-around px-3 gap-1.5 opacity-62">
        {eqColors.map((c, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-full origin-bottom"
            style={{
              height: `${28 + (idx % 3) * 16}px`,
              background: `linear-gradient(to top, ${c}, transparent)`,
              animation: `festEqPulse ${0.8 + (idx % 4) * 0.24}s ease-in-out ${-idx * 0.16}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
