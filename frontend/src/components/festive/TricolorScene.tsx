import React from 'react';

/**
 * Republic Day / Independence Day — Elegant Indian National Pride:
 * - Accurate 24-spoke Ashoka Chakra (#000080) gently rotating behind the UI
 * - Detailed cloth-wave Indian Tricolour Flag with accurate 3:2 horizontal bands & moving fabric folds
 * - Flowing saffron, white & India-green silk ribbon waves across top & bottom
 * - Subtle tricolor petals
 */
export const TricolorScene: React.FC = () => {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="trPole" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top Flowing Tricolor Silk Ribbon Wave */}
      <svg className="absolute top-0 left-0 w-full h-24 opacity-85" viewBox="0 0 420 96" preserveAspectRatio="none">
        <path d="M0 0 H420 V16 C320 40, 160 -2, 0 26 Z" fill="#FF9933" />
        <path d="M0 26 C160 -2, 320 40, 420 16 V30 C320 54, 160 12, 0 40 Z" fill="#FFFFFF" opacity="0.95" />
        <path d="M0 40 C160 12, 320 54, 420 30 V44 C320 68, 160 26, 0 54 Z" fill="#138808" opacity="0.9" />
      </svg>

      {/* Cloth-Wave Indian National Flag waving on pole (top-left) */}
      <svg className="absolute top-4 left-1 w-32 h-24 opacity-90 drop-shadow-sm" viewBox="0 0 140 100" fill="none">
        <rect x="8" y="6" width="4" height="94" rx="2" fill="url(#trPole)" />
        <circle cx="10" cy="6" r="3.5" fill="#FBBF24" stroke="#92400E" strokeWidth="0.8" />
        {/* Saffron Band */}
        <path fill="#FF9933">
          <animate
            attributeName="d"
            dur="3s"
            repeatCount="indefinite"
            values="
              M12 12 C42 6, 72 20, 108 12 V30 C72 38, 42 24, 12 30 Z;
              M12 12 C42 20, 72 6, 108 16 V34 C72 24, 42 38, 12 30 Z;
              M12 12 C42 6, 72 20, 108 12 V30 C72 38, 42 24, 12 30 Z
            "
          />
        </path>
        {/* White Band */}
        <path fill="#FFFFFF">
          <animate
            attributeName="d"
            dur="3s"
            repeatCount="indefinite"
            values="
              M12 30 C42 24, 72 38, 108 30 V48 C72 56, 42 42, 12 48 Z;
              M12 30 C42 38, 72 24, 108 34 V52 C72 42, 42 56, 12 48 Z;
              M12 30 C42 24, 72 38, 108 30 V48 C72 56, 42 42, 12 48 Z
            "
          />
        </path>
        {/* Green Band */}
        <path fill="#138808">
          <animate
            attributeName="d"
            dur="3s"
            repeatCount="indefinite"
            values="
              M12 48 C42 42, 72 56, 108 48 V66 C72 74, 42 60, 12 66 Z;
              M12 48 C42 56, 72 42, 108 52 V70 C72 60, 42 74, 12 66 Z;
              M12 48 C42 42, 72 56, 108 48 V66 C72 74, 42 60, 12 66 Z
            "
          />
        </path>
        {/* Mini Ashoka Chakra centered on White Band */}
        <circle cx="60" cy="39" r="7" fill="none" stroke="#000080" strokeWidth="1.2" />
        <circle cx="60" cy="39" r="1.4" fill="#000080" />
      </svg>

      {/* Center Rotating Accurate 24-Spoke Ashoka Chakra Watermark */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-68 h-68 opacity-[0.095]"
        style={{ animation: 'festSpinSlow 40s linear infinite' }}
        viewBox="0 0 200 200"
      >
        <circle cx="100" cy="100" r="88" fill="none" stroke="#000080" strokeWidth="6" />
        <circle cx="100" cy="100" r="15" fill="#000080" />
        {spokes.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1="100"
            x2="100"
            y2="16"
            stroke="#000080"
            strokeWidth="2.4"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </svg>

      {/* Bottom Flowing Tricolor Silk Ribbon */}
      <svg className="absolute bottom-0 left-0 w-full h-24 opacity-80" viewBox="0 0 420 96" preserveAspectRatio="none">
        <path d="M0 96 H420 V54 C280 86, 140 36, 0 66 Z" fill="#138808" />
        <path d="M0 66 C140 36, 280 86, 420 54 V42 C280 74, 140 24, 0 54 Z" fill="#FFFFFF" opacity="0.94" />
        <path d="M0 54 C140 24, 280 74, 420 42 V30 C280 62, 140 12, 0 42 Z" fill="#FF9933" opacity="0.9" />
      </svg>

      {/* Gentle Floating Tricolor Petals */}
      {['#FF9933', '#138808', '#FF9933', '#FFFFFF', '#138808', '#000080'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-80"
          style={{
            left: `${12 + idx * 15}%`,
            width: 8,
            height: 12,
            backgroundColor: c,
            border: c === '#FFFFFF' ? '1px solid #CBD5E1' : undefined,
            animation: `festFallDown ${8 + idx * 1.4}s linear ${-idx * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
