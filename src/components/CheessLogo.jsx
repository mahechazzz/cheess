import React from 'react';

/**
 * Mascota oficial de Cheess: ratoncito minimalista con corona dorada (SVG).
 */
export function CheessLogo({ size = 40, variant = 'avatar', className = '' }) {
  const isBadge = variant === 'avatar';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Cheess mascot"
    >
      {isBadge && <rect width="64" height="64" rx="12" fill="#eceae4" />}
      {/* Left Ear */}
      <circle cx="17" cy="21" r="9.5" fill="#c7cbd1" stroke="#262421" strokeWidth="2.4" />
      <circle cx="17" cy="21" r="5.3" fill="#f0b6b6" />
      {/* Right Ear */}
      <circle cx="47" cy="21" r="9.5" fill="#c7cbd1" stroke="#262421" strokeWidth="2.4" />
      <circle cx="47" cy="21" r="5.3" fill="#f0b6b6" />
      {/* Head */}
      <ellipse cx="32" cy="36" rx="19" ry="17" fill="#d0d4da" stroke="#262421" strokeWidth="2.4" />
      {/* Crown */}
      <path
        d="M21 20 L23 8.5 L28.5 14.5 L32 6.5 L35.5 14.5 L41 8.5 L43 20 Z"
        fill="#f5b942"
        stroke="#262421"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="6.5" r="2" fill="#ffe184" stroke="#262421" strokeWidth="1.2" />
      <rect x="21" y="17.5" width="22" height="3" rx="1" fill="#e09a24" stroke="#262421" strokeWidth="1.3" />
      {/* Eyes */}
      <circle cx="24.5" cy="35" r="2.7" fill="#262421" />
      <circle cx="23.6" cy="34" r="0.9" fill="#ffffff" />
      <circle cx="39.5" cy="35" r="2.7" fill="#262421" />
      <circle cx="38.6" cy="34" r="0.9" fill="#ffffff" />
      {/* Cheeks */}
      <ellipse cx="20.5" cy="40" rx="3" ry="1.8" fill="#efb0b0" opacity="0.65" />
      <ellipse cx="43.5" cy="40" rx="3" ry="1.8" fill="#efb0b0" opacity="0.65" />
      {/* Nose */}
      <ellipse cx="32" cy="40.5" rx="3.4" ry="2.4" fill="#eb8a8a" stroke="#262421" strokeWidth="1.6" />
      {/* Smile */}
      <path d="M28.5 44.5 Q32 47.5 35.5 44.5" stroke="#262421" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Whiskers */}
      <path
        d="M10 38 L20 40 M10 43 L20 42.5 M54 38 L44 40 M54 43 L44 42.5"
        stroke="#262421"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Avatar de jugador genérico minimalista (igual al estilo del tablero de referencia).
 */
export function PlayerAvatar({ size = 40, color = '#eceae4', iconColor = '#8c9096', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Player avatar"
    >
      <rect width="64" height="64" rx="12" fill={color} />
      <circle cx="32" cy="24" r="11" fill="#c7cbd0" stroke="#3c3f44" strokeWidth="2.4" />
      <path
        d="M14 52 C14 40.5 22 36 32 36 C42 36 50 40.5 50 52"
        fill="#c7cbd0"
        stroke="#3c3f44"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="12" y="50" width="40" height="4" rx="2" fill={iconColor} opacity="0.2" />
    </svg>
  );
}

/**
 * Avatares distintivos para cada bot de Cheess.
 */
export function BotAvatar({ style = 'cheess', size = 40, className = '' }) {
  if (style === 'cheess') {
    return <CheessLogo size={size} className={className} />;
  }

  const palette = {
    brie: { bg: '#e6f4d7', fur: '#d8e3c5', ear: '#f4c0c0', accent: '#8bc34a' },
    gouda: { bg: '#dff2fa', fur: '#c7dce8', ear: '#f5b8c2', accent: '#29b6f6' },
    cheddar: { bg: '#fcebd9', fur: '#e8c7a7', ear: '#f2b199', accent: '#f08a38' },
    roque: { bg: '#efe4fa', fur: '#cfc2e0', ear: '#e6a8d7', accent: '#9c27b0' },
  }[style] || { bg: '#eceae4', fur: '#d0d4da', ear: '#f0b6b6', accent: '#f5b942' };

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <rect width="64" height="64" rx="12" fill={palette.bg} />
      <circle cx="17" cy="21" r="9" fill={palette.fur} stroke="#262421" strokeWidth="2.3" />
      <circle cx="17" cy="21" r="5" fill={palette.ear} />
      <circle cx="47" cy="21" r="9" fill={palette.fur} stroke="#262421" strokeWidth="2.3" />
      <circle cx="47" cy="21" r="5" fill={palette.ear} />
      <ellipse cx="32" cy="37" rx="18.5" ry="16.5" fill={palette.fur} stroke="#262421" strokeWidth="2.3" />
      {/* Accent hat / band */}
      {style === 'roque' ? (
        <path d="M20 22 L24 9 L32 14 L40 9 L44 22 Z" fill={palette.accent} stroke="#262421" strokeWidth="1.9" strokeLinejoin="round" />
      ) : style === 'cheddar' ? (
        <rect x="19" y="17" width="26" height="6" rx="3" fill={palette.accent} stroke="#262421" strokeWidth="1.8" />
      ) : (
        <path d="M24 20 Q32 12 40 20" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" />
      )}
      <circle cx="24.5" cy="36" r="2.6" fill="#262421" />
      <circle cx="23.6" cy="35" r="0.9" fill="#ffffff" />
      <circle cx="39.5" cy="36" r="2.6" fill="#262421" />
      <circle cx="38.6" cy="35" r="0.9" fill="#ffffff" />
      <ellipse cx="32" cy="41.5" rx="3.2" ry="2.2" fill="#eb8a8a" stroke="#262421" strokeWidth="1.5" />
      <path d="M28.5 45.5 Q32 48 35.5 45.5" stroke="#262421" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
