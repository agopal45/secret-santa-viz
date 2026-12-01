import React from 'react';

/**
 * High-transparency chalkboard watermark imprint featuring hand-drawn
 * holiday & rubber-duck doodles: snowflakes, pine trees, wrapped presents,
 * Santa hats, menorahs, wrapping paper patterns, snow drifts, and faint ducks.
 *
 * Kept at low opacity (~0.08–0.13) so it creates cozy atmosphere without ever
 * interfering with graph nodes or edges.
 */
export const HolidayWatermark: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle Snow Drifts along bottom */}
        <g stroke="#ffffff" strokeOpacity="0.1" strokeWidth="2.5" strokeLinecap="round">
          <path d="M-20 940 C180 905, 360 955, 580 925 C790 898, 980 952, 1220 920 C1400 898, 1520 935, 1630 922" />
          <path d="M-10 965 C220 945, 450 980, 720 956 C990 932, 1300 974, 1620 950" strokeDasharray="10 8" />
        </g>

        {/* Christmas Tree (Top Left) */}
        <g transform="translate(85, 95) rotate(-6)" stroke="#bbf7d0" strokeOpacity="0.11" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 10 L30 55 L46 55 L20 100 L42 100 L12 150 L108 150 L78 100 L100 100 L74 55 L90 55 Z" />
          <rect x="52" y="150" width="16" height="24" rx="2" />
          {/* Star on top */}
          <path d="M60 -4 L64 6 L74 6 L66 12 L69 22 L60 16 L51 22 L54 12 L46 6 L56 6 Z" />
          {/* Ornament swirls */}
          <circle cx="54" cy="78" r="4" />
          <circle cx="72" cy="118" r="5" />
          <circle cx="42" cy="130" r="4" />
        </g>

        {/* Menorah (Top Right) */}
        <g transform="translate(1365, 85) rotate(5)" stroke="#fef08a" strokeOpacity="0.11" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {/* Base & center stem */}
          <path d="M40 140 L100 140 M55 140 L70 120 L85 140 M70 120 L70 25" />
          {/* 4 pairs of branches */}
          <path d="M70 105 C42 105, 22 85, 22 45" />
          <path d="M70 105 C98 105, 118 85, 118 45" />
          <path d="M70 92 C48 92, 34 76, 34 45" />
          <path d="M70 92 C92 92, 106 76, 106 45" />
          <path d="M70 79 C55 79, 46 66, 46 45" />
          <path d="M70 79 C85 79, 94 66, 94 45" />
          <path d="M70 66 C61 66, 58 58, 58 45" />
          <path d="M70 66 C79 66, 82 58, 82 45" />
          {/* Candle flames */}
          {[22, 34, 46, 58, 82, 94, 106, 118].map((x) => (
            <path key={x} d={`M${x} 40 C${x - 3} 34, ${x} 28, ${x} 28 C${x} 28, ${x + 3} 34, ${x} 40 Z`} />
          ))}
          <path d="M70 20 C66 13, 70 6, 70 6 C70 6, 74 13, 70 20 Z" />
        </g>

        {/* Wrapped Presents Stack (Bottom Left) */}
        <g transform="translate(110, 740) rotate(-4)" stroke="#fecdd3" strokeOpacity="0.12" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="10" y="55" width="90" height="70" rx="5" />
          <line x1="55" y1="55" x2="55" y2="125" />
          <line x1="10" y1="90" x2="100" y2="90" />
          {/* Bow */}
          <path d="M55 55 C42 40, 32 52, 55 55 C78 52, 68 40, 55 55 Z" />
          {/* Second smaller gift */}
          <rect x="115" y="75" width="60" height="50" rx="4" />
          <line x1="145" y1="75" x2="145" y2="125" />
          <line x1="115" y1="100" x2="175" y2="100" />
          <path d="M145 75 C135 63, 128 73, 145 75 C162 73, 155 63, 145 75 Z" />
        </g>

        {/* Santa Hat (Top Center-Left) */}
        <g transform="translate(460, 75) rotate(-14)" stroke="#fda4af" strokeOpacity="0.1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 72 C25 22, 65 8, 95 45 C75 45, 70 55, 75 72 Z" />
          <rect x="8" y="68" width="74" height="18" rx="9" />
          <circle cx="98" cy="48" r="10" />
        </g>

        {/* Subtle Wrapping Paper Swirls & Ribbon Pattern (Center Right) */}
        <g transform="translate(1150, 420) rotate(8)" stroke="#bae6fd" strokeOpacity="0.09" strokeWidth="2.2" strokeLinecap="round">
          <rect x="0" y="0" width="95" height="95" rx="8" strokeDasharray="8 6" />
          <path d="M15 20 C35 10, 35 45, 55 35 C75 25, 75 60, 85 50" />
          <path d="M15 58 C35 48, 35 80, 55 70 C75 60, 75 88, 85 80" />
          <path d="M47 -14 C35 -25, 25 -10, 47 0 C70 -10, 60 -25, 47 -14 Z" />
        </g>

        {/* Faint Rubber Duck Watermarks (group mascot!) */}
        <g transform="translate(1330, 745) rotate(8)" stroke="#fde047" strokeOpacity="0.11" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 63 C16 55, 19 45, 27 49 C33 52, 37 52, 41 47 C36 39, 38 25, 51 22 C63 19, 74 28, 72 41 C71 46, 68 49, 68 51 C77 54, 83 62, 80 73 C77 83, 62 86, 46 86 C30 86, 20 77, 22 63 Z" />
          <path d="M70 36 C78 34, 87 36, 86 41 C85 45, 75 45, 69 43 Z" />
          <circle cx="60" cy="33" r="2.5" />
        </g>

        <g transform="translate(270, 420) rotate(-12) scale(0.85)" stroke="#fde047" strokeOpacity="0.08" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 63 C16 55, 19 45, 27 49 C33 52, 37 52, 41 47 C36 39, 38 25, 51 22 C63 19, 74 28, 72 41 C71 46, 68 49, 68 51 C77 54, 83 62, 80 73 C77 83, 62 86, 46 86 C30 86, 20 77, 22 63 Z" />
          <path d="M70 36 C78 34, 87 36, 86 41 C85 45, 75 45, 69 43 Z" />
        </g>

        {/* Candy Cane & Holly (Bottom Center-Right) */}
        <g transform="translate(960, 800) rotate(16)" stroke="#fecaca" strokeOpacity="0.1" strokeWidth="2.5" strokeLinecap="round">
          <path d="M25 85 L25 32 C25 14, 52 14, 52 32" />
          <path d="M36 85 L36 33 C36 26, 41 26, 41 32" />
          <line x1="25" y1="50" x2="36" y2="44" />
          <line x1="25" y1="68" x2="36" y2="62" />
        </g>

        {/* Hand-drawn Snowflakes scattered lightly across the board */}
        {[
          { x: 320, y: 185, s: 1.0, rot: 12 },
          { x: 760, y: 120, s: 0.9, rot: 25 },
          { x: 1090, y: 170, s: 1.15, rot: -10 },
          { x: 610, y: 490, s: 0.75, rot: 18 },
          { x: 930, y: 540, s: 0.85, rot: -15 },
          { x: 150, y: 510, s: 0.95, rot: 8 },
          { x: 1445, y: 495, s: 1.05, rot: 22 },
          { x: 540, y: 840, s: 1.0, rot: -8 },
          { x: 1180, y: 825, s: 0.85, rot: 14 },
        ].map((flake, idx) => (
          <g
            key={idx}
            transform={`translate(${flake.x}, ${flake.y}) rotate(${flake.rot}) scale(${flake.s})`}
            stroke="#e2e8f0"
            strokeOpacity="0.11"
            strokeWidth="2.1"
            strokeLinecap="round"
          >
            <line x1="-22" y1="0" x2="22" y2="0" />
            <line x1="0" y1="-22" x2="0" y2="22" />
            <line x1="-15" y1="-15" x2="15" y2="15" />
            <line x1="-15" y1="15" x2="15" y2="-15" />
            <path d="M-16 -5 L-11 0 L-16 5 M16 -5 L11 0 L16 5 M-5 -16 L0 -11 L5 -16 M-5 16 L0 11 L5 16" />
          </g>
        ))}

        {/* Falling chalk snow dots */}
        {[
          [220, 290], [420, 310], [670, 240], [880, 290], [1020, 330], [1280, 260],
          [180, 640], [390, 670], [720, 720], [860, 650], [1120, 660], [1410, 630],
          [510, 190], [1230, 140], [790, 860], [1480, 320],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={i % 3 === 0 ? 3.5 : 2.2}
            fill="#ffffff"
            fillOpacity={i % 2 === 0 ? 0.1 : 0.06}
          />
        ))}
      </svg>
    </div>
  );
};
