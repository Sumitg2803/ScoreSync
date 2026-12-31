import React from 'react';

/**
 * Ganesh Chaturthi — Front-and-Center Devotional Ganeshotsav:
 * - Centerpiece Lord Ganesha illustration raised into the open upper-mid zone (top-[21%])
 * - Modaks plate & flickering diya positioned at open mid-side perches (top-[50%])
 * - All <defs> gradients inlined directly inside their own <svg>.
 */
export const GaneshChaturthiScene: React.FC = () => {
  const toran = [8, 22, 36, 50, 64, 78, 92];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Traditional Marigold & Mango-Leaf Toran draped across top */}
      <svg className="absolute top-0 left-0 w-full h-18 opacity-95" viewBox="0 0 420 72" preserveAspectRatio="none">
        <path d="M0 8 Q105 34, 210 10 Q315 34, 420 8" stroke="#15803D" strokeWidth="3.5" fill="none" />
        {toran.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = 12 + (i % 2 === 0 ? 0 : 9);
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <path d="M0 2 C-9 18, -5 30, 0 36 C5 30, 9 18, 0 2 Z" fill="#16A34A" stroke="#14532D" strokeWidth="0.9" />
              <line x1="0" y1="6" x2="0" y2="32" stroke="#86EFAC" strokeWidth="0.8" opacity="0.65" />
              <circle cx="0" cy="0" r="9" fill={i % 2 === 0 ? '#EA580C' : '#FACC15'} stroke="#9A3412" strokeWidth="1" />
              <circle cx="0" cy="0" r="5" fill={i % 2 === 0 ? '#FDBA74' : '#F59E0B'} />
              <circle cx="0" cy="0" r="2" fill="#7C2D12" />
            </g>
          );
        })}
      </svg>

      {/* Twin Swinging Brass Temple Bells */}
      {[10, 90].map((left, i) => (
        <div
          key={i}
          className="absolute top-2 -translate-x-1/2 origin-top opacity-90"
          style={{ left: `${left}%`, animation: `festBellSwing ${3.2 + i * 0.5}s ease-in-out infinite` }}
        >
          <div className="w-[1.5px] h-10 bg-amber-700 mx-auto" />
          <svg width="24" height="26" viewBox="0 0 28 30">
            <defs>
              <linearGradient id={`gcBell${i}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
            </defs>
            <path d="M14 2 C8 2, 5 9, 5 17 L2 23 H26 L23 17 C23 9, 20 2, 14 2 Z" fill={`url(#gcBell${i})`} stroke="#78350F" strokeWidth="1.2" />
            <circle cx="14" cy="25" r="3" fill="#78350F" />
          </svg>
        </div>
      ))}

      {/* Grand Centerpiece Lord Ganesha Illustration (Open Upper-Mid Zone — unmistakable!) */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-64 h-64 opacity-[0.42] flex items-center justify-center">
        <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(253,224,71,0.52) 0%, rgba(251,146,60,0.22) 52%, transparent 74%)' }} />
        <svg className="w-60 h-60 relative" viewBox="0 0 220 230" fill="none">
          <defs>
            <linearGradient id="gcCrown" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="110" cy="108" r="88" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.6" style={{ transformOrigin: '110px 108px', animation: 'festSpinSlow 48s linear infinite' }} />
          <path d="M84 62 Q110 48, 136 62 L130 46 Q110 36, 90 46 Z" fill="url(#gcCrown)" stroke="#9A3412" strokeWidth="1.6" />
          <path d="M90 46 L110 14 L130 46 Q110 36, 90 46 Z" fill="url(#gcCrown)" stroke="#9A3412" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="110" cy="12" r="4.5" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.2" />
          <circle cx="110" cy="36" r="4" fill="#10B981" stroke="#FEF08A" strokeWidth="1" />
          <path d="M80 76 C36 62, 22 104, 42 134 C56 154, 78 140, 82 118" fill="#FED7AA" stroke="#C2410C" strokeWidth="3.5" strokeLinecap="round" pathLength="100" strokeDasharray="100" style={{ animation: 'festDrawGanesha 9s ease-in-out infinite' }} />
          <path d="M140 76 C184 62, 198 104, 178 134 C164 154, 142 140, 138 118" fill="#FED7AA" stroke="#C2410C" strokeWidth="3.5" strokeLinecap="round" pathLength="100" strokeDasharray="100" style={{ animation: 'festDrawGanesha 9s ease-in-out infinite' }} />
          <circle cx="48" cy="138" r="4" fill="url(#gcCrown)" stroke="#9A3412" strokeWidth="1" />
          <circle cx="172" cy="138" r="4" fill="url(#gcCrown)" stroke="#9A3412" strokeWidth="1" />
          <path d="M82 64 C98 56, 122 56, 138 64 C146 80, 142 104, 132 116 C122 128, 108 134, 106 154 C104 176, 88 192, 68 182 C54 174, 58 156, 72 158 C80 160, 78 172, 70 172" fill="#FFEDD5" stroke="#C2410C" strokeWidth="4.2" strokeLinecap="round" pathLength="100" strokeDasharray="100" style={{ animation: 'festDrawGanesha 9s ease-in-out 0.2s infinite' }} />
          <path d="M98 116 Q110 121, 124 114 M95 130 Q106 134, 118 128 M92 144 Q102 148, 112 142" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M126 122 Q138 134, 146 126" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M90 92 Q97 86, 104 92 M116 92 Q123 86, 130 92" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M98 69 Q110 66, 122 69 M100 74 Q110 71, 120 74" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M110 67 L110 79" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="110" cy="81" r="2.6" fill="#DC2626" />
        </svg>
      </div>

      {/* Brass Plate with Sculpted Modaks (Open Mid-Right Perch) */}
      <svg className="absolute top-[50%] right-1 w-24 h-16 opacity-90" viewBox="0 0 96 60">
        <defs>
          <linearGradient id="gcPlate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <ellipse cx="48" cy="48" rx="42" ry="8" fill="url(#gcPlate)" stroke="#92400E" strokeWidth="1.5" />
        {[28, 48, 68].map((x, idx) => {
          const y = idx === 1 ? 26 : 32;
          return (
            <g key={x}>
              <path d={`M${x} ${y - 14} C${x + 12} ${y - 2}, ${x + 13} ${y + 14}, ${x} ${y + 14} C${x - 13} ${y + 14}, ${x - 12} ${y - 2}, ${x} ${y - 14} Z`} fill="#FEF3C7" stroke="#D97706" strokeWidth="1.3" />
              <path d={`M${x} ${y - 12} V${y + 12}`} stroke="#F59E0B" strokeWidth="0.9" opacity="0.7" />
            </g>
          );
        })}
      </svg>

      {/* Flickering Brass Diya (Open Mid-Left Perch) */}
      <svg className="absolute top-[50%] left-2 w-16 h-16 opacity-95" viewBox="0 0 48 44">
        <defs>
          <linearGradient id="gcDiya" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <g style={{ transformOrigin: '24px 18px', animation: 'festFlicker 1.4s ease-in-out infinite' }}>
          <path d="M24 2 C30 11, 30 19, 24 21 C18 19, 18 11, 24 2 Z" fill="#F97316" />
          <path d="M24 7 C27 13, 27 18, 24 20 C21 18, 21 13, 24 7 Z" fill="#FEF08A" />
        </g>
        <path d="M6 24 Q24 40, 42 24 Q34 28, 24 28 Q14 28, 6 24 Z" fill="url(#gcDiya)" stroke="#92400E" strokeWidth="1.3" />
      </svg>

      {/* Falling Hibiscus & Marigold Petals */}
      {['#DB2777', '#F97316', '#FACC15', '#EA580C', '#EC4899', '#F59E0B'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-80"
          style={{ left: `${10 + idx * 16}%`, width: 10, height: 7, backgroundColor: c, animation: `festFallDown ${8 + idx * 1.4}s linear ${-idx * 2}s infinite` }}
        />
      ))}
    </div>
  );
};
