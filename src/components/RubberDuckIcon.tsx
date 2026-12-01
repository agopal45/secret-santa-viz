import React from 'react';
import { DuckShape } from '../types';
import { getDuckColor } from '../utils/graph';

interface RubberDuckIconProps {
  shape: DuckShape;
  colorId: string;
  size?: number;
  className?: string;
}

/**
 * Renders one of 4 distinct hand-drawn pastel rubber duck illustrations:
 * 0: Baseball Cap Duck (forwards cap)
 * 1: Beanie Duck
 * 2: Shades Duck (sunglasses + backwards cap)
 * 3: Sweater Duck
 */
export const RubberDuckIcon: React.FC<RubberDuckIconProps> = ({
  shape,
  colorId,
  size = 64,
  className = '',
}) => {
  const palette = getDuckColor(colorId);
  const fill = palette.fill;
  const stroke = palette.stroke;
  const beak = palette.beak;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: 'visible' }}
    >
      {shape === 0 && (
        /* SHAPE 0: Baseball Cap Duck */
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Body */}
          <path
            d="M22 65 C16 56, 19 46, 27 51 C33 55, 37 53, 41 48 C37 39, 40 27, 52 25 C64 23, 73 32, 71 43 C70 47, 68 50, 69 53 C77 56, 82 64, 79 74 C76 83, 62 86, 46 86 C31 86, 22 77, 22 65 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.8"
          />
          {/* Forwards Baseball Cap */}
          <path
            d="M39 29 C39 16, 65 15, 69 28 Z"
            fill="#89B4E8"
            stroke="#C7DDF6"
            strokeWidth="2.2"
          />
          {/* Cap Panel Seam & Top Button */}
          <path d="M53 17 C55 21, 55 25, 55 28" stroke="#C7DDF6" strokeWidth="1.5" />
          <circle cx="53" cy="15.5" r="2.2" fill="#C7DDF6" />
          {/* Forwards Cap Brim */}
          <path
            d="M38 28 C48 25, 72 25, 83 29 C79 33, 68 32, 56 30 C46 30, 40 30, 38 28 Z"
            fill="#6E9ED8"
            stroke="#C7DDF6"
            strokeWidth="2.2"
          />
          {/* Wing */}
          <path
            d="M41 61 C51 57, 63 61, 61 70 C59 76, 44 77, 38 71 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Beak */}
          <path
            d="M70 38 C79 37, 87 39, 85 44 C83 47, 74 47, 69 44 Z"
            fill={beak}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Eye */}
          <circle cx="60" cy="36" r="3.2" fill="#2B303A" />
          <circle cx="61.1" cy="34.9" r="1" fill="#ffffff" />
        </g>
      )}

      {shape === 1 && (
        /* SHAPE 1: Beanie Duck */
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Body */}
          <path
            d="M21 67 C14 58, 17 48, 25 53 C31 57, 36 54, 40 49 C37 40, 40 28, 52 26 C64 24, 73 33, 71 45 C70 49, 67 51, 68 54 C76 57, 81 66, 78 75 C75 83, 61 86, 46 86 C31 86, 22 79, 21 67 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.8"
          />
          {/* Cozy Pastel Beanie */}
          <path
            d="M39 30 C41 16, 62 14, 67 28 Z"
            fill="#E58B8B"
            stroke="#F6D5D5"
            strokeWidth="2.2"
          />
          {/* Hat Fluffy Brim */}
          <path
            d="M36 30 C44 26, 61 26, 69 29 C70 33, 66 35, 53 34 C41 34, 36 33, 36 30 Z"
            fill="#F3F0E8"
            stroke="#DED9CE"
            strokeWidth="2.1"
          />
          {/* Pom-Pom */}
          <circle cx="52" cy="14" r="5" fill="#F3F0E8" stroke="#DED9CE" strokeWidth="2" />
          {/* Wing */}
          <path
            d="M41 61 C51 58, 63 62, 60 71 C58 77, 43 76, 38 70 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Beak */}
          <path
            d="M69 39 C78 37, 87 40, 85 44 C83 47, 74 47, 68 45 Z"
            fill={beak}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Eye */}
          <circle cx="60" cy="37" r="3.2" fill="#2B303A" />
          <circle cx="61" cy="36" r="1" fill="#ffffff" />
        </g>
      )}

      {shape === 2 && (
        /* SHAPE 2: Shades Duck (Backwards Cap + Sunglasses) */
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Body */}
          <path
            d="M19 64 C13 55, 19 46, 28 51 C35 55, 40 52, 43 46 C39 38, 41 26, 53 24 C65 22, 74 31, 72 42 C71 47, 68 49, 70 52 C79 55, 84 64, 80 74 C76 83, 60 86, 45 86 C29 86, 20 76, 19 64 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.8"
          />
          {/* Backwards Cap Dome */}
          <path
            d="M40 28 C41 15, 65 15, 69 27 Z"
            fill="#E5A2BE"
            stroke="#F5D7E4"
            strokeWidth="2.2"
          />
          {/* Top Cap Button & Strap Arch */}
          <circle cx="54" cy="15.5" r="2.2" fill="#F5D7E4" />
          <path d="M44 26 C46 21, 50 21, 52 26" stroke="#F5D7E4" strokeWidth="1.6" fill="#C97E9E" />
          {/* Backwards Cap Brim pointing left */}
          <path
            d="M27 29 C32 25, 45 25, 69 27 C67 30, 44 30, 31 32 C28 32, 26 30, 27 29 Z"
            fill="#D484A6"
            stroke="#F5D7E4"
            strokeWidth="2.1"
          />
          {/* Sunglasses */}
          <path
            d="M42 33 L73 32 L71 40 C68 42, 61 42, 58 37 L55 37 C53 42, 46 42, 43 39 Z"
            fill="#363B47"
            stroke="#E5E7EB"
            strokeWidth="2.1"
          />
          <line x1="47" y1="35" x2="51" y2="38" stroke="#9CA3AF" strokeWidth="1.4" />
          <line x1="63" y1="34" x2="67" y2="37" stroke="#9CA3AF" strokeWidth="1.4" />
          {/* Wing */}
          <path
            d="M38 61 C48 56, 62 57, 63 66 C64 73, 47 76, 37 70 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Beak */}
          <path
            d="M71 41 C80 40, 88 42, 86 47 C84 50, 74 50, 69 47 Z"
            fill={beak}
            stroke={stroke}
            strokeWidth="2.3"
          />
        </g>
      )}

      {shape === 3 && (
        /* SHAPE 3: Sweater Duck */
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Body */}
          <path
            d="M22 65 C16 56, 19 46, 27 51 C33 55, 37 53, 41 48 C37 39, 40 27, 52 25 C64 23, 73 32, 71 43 C70 47, 68 50, 69 53 C77 56, 82 64, 79 74 C76 83, 62 86, 46 86 C31 86, 22 77, 22 65 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.8"
          />
          {/* Cozy Pastel Knit Sweater */}
          <path
            d="M35 52 C45 55, 59 54, 69 53 C76 57, 81 64, 79 73 C76 81, 63 85, 47 85 C34 85, 25 79, 23 68 C25 60, 29 55, 35 52 Z"
            fill="#81B896"
            stroke="#C9E6D3"
            strokeWidth="2.2"
          />
          {/* Sweater Ribbed Collar */}
          <path
            d="M37 51 C46 55, 59 55, 68 51 C69 55, 64 58, 52 58 C41 58, 36 55, 37 51 Z"
            fill="#E39090"
            stroke="#F5D3D3"
            strokeWidth="1.8"
          />
          {/* Festive Zig-Zag & Dots Pattern on Sweater */}
          <path
            d="M29 66 L36 62 L43 67 L51 62 L59 67 L67 62 L74 66"
            stroke="#F6E89C"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="40" cy="75" r="1.8" fill="#F5D3D3" />
          <circle cx="53" cy="76" r="1.8" fill="#F6E89C" />
          <circle cx="65" cy="74" r="1.8" fill="#F5D3D3" />
          {/* Sweater Wing/Sleeve */}
          <path
            d="M41 61 C50 58, 60 62, 58 70 C56 76, 43 76, 38 70 Z"
            fill="#6DA382"
            stroke="#C9E6D3"
            strokeWidth="2.1"
          />
          {/* Beak */}
          <path
            d="M70 37 C79 36, 87 38, 85 43 C83 46, 74 46, 69 43 Z"
            fill={beak}
            stroke={stroke}
            strokeWidth="2.3"
          />
          {/* Eye */}
          <circle cx="60" cy="34" r="3.2" fill="#2B303A" />
          <circle cx="61.1" cy="32.9" r="1" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};
