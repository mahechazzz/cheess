import React from 'react';

/**
 * Piezas vectoriales SVG estilo Cartoon Minimalista inspiradas exactamente en la referencia:
 * - Contorno oscuro definido (stroke)
 * - Blancas en tono crema suave (#f7f1de)
 * - Negras en gris carbón (#3d3e42)
 * - Detalles dorados en coronas, bandas y cruces (#f5b942)
 */
const PALETTES = {
  cheess: {
    w: { fill: '#f8f1dc', shade: '#e3d6b2', stroke: '#231f1b', gold: '#f5b942', goldDark: '#c9881d', detail: '#4a4134' },
    b: { fill: '#3f4044', shade: '#2b2c30', stroke: '#191715', gold: '#e8ae3d', goldDark: '#b37b16', detail: '#6f7278' },
  },
  classic: {
    w: { fill: '#ffffff', shade: '#e4e6e9', stroke: '#1f2328', gold: '#f1f3f5', goldDark: '#cbd0d6', detail: '#2d3137' },
    b: { fill: '#2f3237', shade: '#1f2125', stroke: '#111214', gold: '#4e5259', goldDark: '#36393e', detail: '#646870' },
  },
  minimal: {
    w: { fill: '#fdf3d3', shade: '#ebd38e', stroke: '#3a2611', gold: '#f5b942', goldDark: '#b87414', detail: '#5a3a18' },
    b: { fill: '#382a1e', shade: '#241a12', stroke: '#160f0a', gold: '#f5b942', goldDark: '#b87414', detail: '#8a6d49' },
  },
};

export function ChessPiece({ type, color, theme = 'cheess', className = '' }) {
  const paletteSet = PALETTES[theme] || PALETTES.cheess;
  const p = paletteSet[color] || paletteSet.w;
  const sw = 2.6;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-full h-full select-none piece-shadow ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      draggable={false}
    >
      {type === 'p' && (
        <g>
          {/* Base */}
          <path
            d="M17 54 H47 C48.5 54 49 52.5 48.2 50.8 L44.5 46 H19.5 L15.8 50.8 C15 52.5 15.5 54 17 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Body */}
          <path
            d="M21.5 46 C22.5 39 25 35 26 29.5 H38 C39 35 41.5 39 42.5 46 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Collar */}
          <rect x="21" y="25.5" width="22" height="5" rx="2.5" fill={p.shade} stroke={p.stroke} strokeWidth={sw - 0.3} />
          {/* Head */}
          <circle cx="32" cy="18.5" r="8.8" fill={p.fill} stroke={p.stroke} strokeWidth={sw} />
          {/* Subtle highlight */}
          <path d="M27.5 14.5 Q30 12.2 33 13" stroke={color === 'w' ? '#ffffff' : p.detail} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          {/* Subtle cheese dimple on cheess theme */}
          {theme === 'cheess' && (
            <>
              <circle cx="36" cy="40" r="1.6" fill={p.shade} opacity="0.7" />
              <circle cx="28" cy="42.5" r="1.1" fill={p.shade} opacity="0.65" />
            </>
          )}
        </g>
      )}

      {type === 'r' && (
        <g>
          {/* Base */}
          <path
            d="M14 54 H50 C51.2 54 51.8 52.5 51 51 L47 46 H17 L13 51 C12.2 52.5 12.8 54 14 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Tower Body */}
          <path
            d="M19 46 L21 24 H43 L45 46 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Gold Band */}
          <rect x="20.2" y="24" width="23.6" height="4" fill={p.gold} stroke={p.stroke} strokeWidth={sw - 0.5} />
          {/* Battlements */}
          <path
            d="M16 24 V13 H22.5 V18 H28.5 V13 H35.5 V18 H41.5 V13 H48 V24 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Arch detail */}
          <path
            d="M27.5 46 V39 C27.5 36.2 29.5 34.5 32 34.5 C34.5 34.5 36.5 36.2 36.5 39 V46"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth="2"
          />
          {/* Brick line */}
          <path d="M23 31 H28 M36 31 H41" stroke={p.detail} strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
        </g>
      )}

      {type === 'n' && (
        <g>
          {/* Base */}
          <path
            d="M15 54 H49 C50.5 54 51 52.4 50 50.8 L46 46 H18 L14 50.8 C13 52.4 13.5 54 15 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Neck & Head */}
          <path
            d="M20 46 C19 36 22 28 28 21 L23 23.5 C19.5 25 16 22 16 19 C16 16.8 18 15 21 13.5 C26 11 31 10.5 35.5 11.5 L39 7.5 L42 13 C46.5 17 48 24 47.5 34 C47 39 45.5 43 44 46 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Mane accent */}
          <path
            d="M36 12.5 C41 16.5 43.2 23 42.5 33 C42.2 38 41 42 39.5 45"
            stroke={p.gold}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Jawline */}
          <path
            d="M28 21 C30.5 24 28.5 29.5 24.5 32.5"
            stroke={p.stroke}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Eye */}
          <circle cx="28" cy="18" r="2.1" fill={p.stroke} />
          {/* Nostril */}
          <circle cx="20.5" cy="20" r="1.4" fill={p.stroke} opacity="0.7" />
        </g>
      )}

      {type === 'b' && (
        <g>
          {/* Base */}
          <path
            d="M15 54 H49 C50.5 54 51 52.5 50 51 L46 46 H18 L14 51 C13 52.5 13.5 54 15 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Body */}
          <path
            d="M22 46 L25 34 H39 L42 46 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Gold Collar */}
          <rect x="21" y="31.5" width="22" height="4.8" rx="2.4" fill={p.gold} stroke={p.stroke} strokeWidth={sw - 0.5} />
          {/* Mitre */}
          <path
            d="M21 31 C19.5 22 25 14.5 32 11 C39 14.5 44.5 22 43 31 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Top finial */}
          <circle cx="32" cy="9" r="3.4" fill={p.gold} stroke={p.stroke} strokeWidth={sw - 0.4} />
          {/* Cross */}
          <path d="M32 18.5 V26.5 M28 22.5 H36" stroke={p.stroke} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {type === 'q' && (
        <g>
          {/* Base */}
          <path
            d="M13.5 54 H50.5 C52 54 52.5 52.5 51.5 50.8 L47 45.5 H17 L12.5 50.8 C11.5 52.5 12 54 13.5 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Gold Rim */}
          <rect x="17" y="40.5" width="30" height="5" rx="2" fill={p.gold} stroke={p.stroke} strokeWidth={sw - 0.4} />
          {/* Crown body */}
          <path
            d="M17.5 40.5 L12.5 19 L23.5 30 L32 14 L40.5 30 L51.5 19 L46.5 40.5 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Crown Jewels */}
          <circle cx="12" cy="17.5" r="3.3" fill={p.gold} stroke={p.stroke} strokeWidth="2" />
          <circle cx="22.5" cy="13.5" r="3.1" fill={p.gold} stroke={p.stroke} strokeWidth="2" opacity="0" />
          <circle cx="32" cy="12" r="3.7" fill={p.gold} stroke={p.stroke} strokeWidth="2" />
          <circle cx="52" cy="17.5" r="3.3" fill={p.gold} stroke={p.stroke} strokeWidth="2" />
          {/* Subtle highlight lines */}
          <path d="M23 36.5 H41" stroke={p.detail} strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
        </g>
      )}

      {type === 'k' && (
        <g>
          {/* Cross */}
          <path d="M32 6.5 V16.5 M27 11 H37" stroke={p.stroke} strokeWidth="6.2" strokeLinecap="round" />
          <path d="M32 7 V16.5 M27.5 11 H36.5" stroke={p.gold} strokeWidth="3.1" strokeLinecap="round" />
          {/* Base */}
          <path
            d="M14 54 H50 C51.5 54 52 52.5 51 50.8 L47 45.5 H17 L13 50.8 C12 52.5 12.5 54 14 54 Z"
            fill={p.shade}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Gold Band */}
          <rect x="17" y="40.5" width="30" height="5" rx="2" fill={p.gold} stroke={p.stroke} strokeWidth={sw - 0.4} />
          {/* Crown lobes */}
          <path
            d="M18 40.5 L15 26 C14.5 21 19 17 24.5 17 C27.8 17 30.2 18.8 32 21.5 C33.8 18.8 36.2 17 39.5 17 C45 17 49.5 21 49 26 L46 40.5 Z"
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Center ridge */}
          <path d="M32 21.5 V40.5" stroke={p.gold} strokeWidth="2.8" />
          <path d="M23 36.5 H41" stroke={p.detail} strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
        </g>
      )}
    </svg>
  );
}
