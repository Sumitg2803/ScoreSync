import React from 'react';

/**
 * Ganesh Chaturthi:
 * - Live SVG stroke-drawing animation of Lord Ganesha sketching crown, ears, trunk & tilak line-by-line
 * - Traditional marigold & mango-leaf Toran garland draped across the top edge
 * - Soft falling hibiscus & marigold petals
 */
export const GaneshChaturthiScene: React.FC = () => {
  const toranItems = [8, 22, 36, 50, 64, 78, 92];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Traditional Marigold & Mango-Leaf Toran at Top Edge */}
      <svg className="absolute top-0 left-0 w-full h-16 opacity-90" viewBox="0 0 420 64" preserveAspectRatio="none">
        <path d="M0 6 Q105 32, 210 10 Q315 32, 420 6" stroke="#15803D" strokeWidth="3" fill="none" />
        {toranItems.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = i % 2 === 0 ? 14 : 20;
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              {/* Mango leaf */}
              <path d="M0 0 Q-7 16, 0 28 Q7 16, 0 0 Z" fill="#16A34A" stroke="#14532D" strokeWidth="0.8" />
              {/* Marigold blossom */}
              <circle cx="0" cy="0" r="8" fill={i % 2 === 0 ? '#F97316' : '#FACC15'} stroke="#C2410C" strokeWidth="1" />
              <circle cx="0" cy="0" r="3" fill="#EA580C" />
            </g>
          );
        })}
      </svg>

      {/* Live Stroke-Drawing Animation of Lord Ganesha (centered watermark behind UI) */}
      <svg
        className="absolute bottom-6 left-1/2 -translate-x-1/2 w-56 h-56 opacity-[0.26]"
        viewBox="0 0 200 200"
        fill="none"
      >
        {/* Crown / Mukut */}
        <path
          d="M72 52 L100 18 L128 52 Z"
          stroke="#EA580C"
          strokeWidth="4"
          strokeLinejoin="round"
          pathLength="100"
          strokeDasharray="100"
          style={{ animation: 'festDrawGanesha 7.5s ease-in-out infinite' }}
        />
        <circle cx="100" cy="14" r="4" fill="#FACC15" />

        {/* Big Ears */}
        <path
          d="M68 68 C30 56, 20 98, 42 122 C54 134, 68 124, 70 110"
          stroke="#EA580C"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          style={{ animation: 'festDrawGanesha 7.5s ease-in-out 0.3s infinite' }}
        />
        <path
          d="M132 68 C170 56, 180 98, 158 122 C146 134, 132 124, 130 110"
          stroke="#EA580C"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          style={{ animation: 'festDrawGanesha 7.5s ease-in-out 0.3s infinite' }}
        />

        {/* Graceful Curved Trunk (Left-turning Siddhivinayak style) */}
        <path
          d="M76 58 C94 52, 118 56, 126 74 C132 88, 122 104, 108 110 C96 116, 90 132, 96 150 C102 168, 86 182, 70 174 C58 168, 60 154, 70 154"
          stroke="#C2410C"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          style={{ animation: 'festDrawGanesha 7.5s ease-in-out 0.6s infinite' }}
        />

        {/* Eyes & Tilak */}
        <path d="M84 82 Q90 77, 96 82" stroke="#7C2D12" strokeWidth="3" strokeLinecap="round" />
        <path d="M108 82 Q114 77, 120 82" stroke="#7C2D12" strokeWidth="3" strokeLinecap="round" />
        <path d="M102 64 L102 74" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="102" cy="76" r="2.5" fill="#DC2626" />
      </svg>

      {/* Falling Hibiscus & Marigold Petals */}
      {['#DB2777', '#F97316', '#FACC15', '#EA580C', '#EC4899'].map((c, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full opacity-75"
          style={{
            left: `${12 + idx * 18}%`,
            width: 10,
            height: 7,
            backgroundColor: c,
            animation: `festFallDown ${8 + idx * 1.3}s linear ${-idx * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
