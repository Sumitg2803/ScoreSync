import React from 'react';

/**
 * Republic Day / Independence Day (Tricolor Pride):
 * - Rotating fine-line 24-spoke Ashoka Chakra watermark behind UI
 * - Billowing saffron, white & India-green silk ribbon waves across top & bottom corners
 */
export const TricolorScene: React.FC = () => {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Flowing Tricolor Silk Wave */}
      <svg className="absolute top-0 left-0 w-full h-24 opacity-80" viewBox="0 0 420 96" preserveAspectRatio="none">
        <path d="M0 0 H420 V18 C320 42, 160 -2, 0 28 Z" fill="#FF9933" />
        <path d="M0 28 C160 -2, 320 42, 420 18 V32 C320 56, 160 12, 0 42 Z" fill="#FFFFFF" opacity="0.9" />
        <path d="M0 42 C160 12, 320 56, 420 32 V42 C320 66, 160 22, 0 52 Z" fill="#138808" opacity="0.88" />
      </svg>

      {/* Center Rotating Ashoka Chakra Watermark */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-[0.09]"
        style={{ animation: 'festSpinSlow 36s linear infinite' }}
        viewBox="0 0 200 200"
      >
        <circle cx="100" cy="100" r="88" fill="none" stroke="#000080" strokeWidth="6" />
        <circle cx="100" cy="100" r="14" fill="#000080" />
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
      <svg className="absolute bottom-0 left-0 w-full h-24 opacity-75" viewBox="0 0 420 96" preserveAspectRatio="none">
        <path d="M0 96 H420 V54 C280 86, 140 36, 0 66 Z" fill="#138808" />
        <path d="M0 66 C140 36, 280 86, 420 54 V44 C280 76, 140 26, 0 56 Z" fill="#FFFFFF" opacity="0.9" />
        <path d="M0 56 C140 26, 280 76, 420 44 V34 C280 66, 140 16, 0 46 Z" fill="#FF9933" opacity="0.88" />
      </svg>

      {/* Floating Tricolor Ribbon Petals */}
      {['#FF9933', '#138808', '#FF9933', '#FFFFFF', '#138808', '#000080'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-80"
          style={{
            left: `${12 + idx * 15}%`,
            width: 8,
            height: 14,
            backgroundColor: c,
            border: c === '#FFFFFF' ? '1px solid #CBD5E1' : undefined,
            animation: `festFallDown ${7 + idx * 1.4}s linear ${-idx * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
