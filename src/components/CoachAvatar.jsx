import React from 'react';

/**
 * 4 avatares SVG reactivos para los Entrenadores de IA.
 * Cambian de expresión según mood: 'happy' | 'surprised' | 'thinking' | 'worried' | 'neutral'.
 */
export function CoachAvatar({ type = 'mouse', mood = 'happy', size = 56, className = '' }) {
  const palettes = {
    mouse: { bg: '#f6e7c4', main: '#d2d6dc', ear: '#f2b8b8', accent: '#f5b942' },
    cat: { bg: '#d9f0fb', main: '#f3d0a4', ear: '#f4a9b6', accent: '#56ccf2' },
    owl: { bg: '#dff2e1', main: '#b89f87', ear: '#8e755e', accent: '#81c784' },
    fox: { bg: '#fde2ea', main: '#f2994a', ear: '#fff1e0', accent: '#f48fb1' },
  };
  const p = palettes[type] || palettes.mouse;

  const renderEyes = () => {
    if (mood === 'happy') {
      return (
        <>
          <path d="M21 34 Q24.5 30 28 34" stroke="#262421" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M36 34 Q39.5 30 43 34" stroke="#262421" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (mood === 'surprised') {
      return (
        <>
          <circle cx="24.5" cy="33.5" r="4" fill="#ffffff" stroke="#262421" strokeWidth="2" />
          <circle cx="24.5" cy="33.5" r="1.8" fill="#262421" />
          <circle cx="39.5" cy="33.5" r="4" fill="#ffffff" stroke="#262421" strokeWidth="2" />
          <circle cx="39.5" cy="33.5" r="1.8" fill="#262421" />
        </>
      );
    }
    if (mood === 'worried') {
      return (
        <>
          <path d="M21 29 L28 31.5" stroke="#262421" strokeWidth="2" strokeLinecap="round" />
          <path d="M43 29 L36 31.5" stroke="#262421" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24.5" cy="35" r="2.4" fill="#262421" />
          <circle cx="39.5" cy="35" r="2.4" fill="#262421" />
        </>
      );
    }
    // thinking / neutral
    return (
      <>
        <circle cx="24.5" cy="34" r="2.6" fill="#262421" />
        <circle cx="23.6" cy="33" r="0.9" fill="#ffffff" />
        <circle cx="39.5" cy="34" r="2.6" fill="#262421" />
        <circle cx="38.6" cy="33" r="0.9" fill="#ffffff" />
        {mood === 'thinking' && (
          <path d="M36 28.5 L43 27.5" stroke="#262421" strokeWidth="2" strokeLinecap="round" />
        )}
      </>
    );
  };

  const renderMouth = () => {
    if (mood === 'happy') {
      return <path d="M27 44 Q32 49.5 37 44" stroke="#262421" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    }
    if (mood === 'surprised') {
      return <ellipse cx="32" cy="46" rx="3.4" ry="4" fill="#d96b6b" stroke="#262421" strokeWidth="2" />;
    }
    if (mood === 'worried') {
      return <path d="M27 47 Q32 43 37 47" stroke="#262421" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    }
    if (mood === 'thinking') {
      return <path d="M28 45.5 L36 44" stroke="#262421" strokeWidth="2.2" strokeLinecap="round" />;
    }
    return <path d="M28 45 Q32 47 36 45" stroke="#262421" strokeWidth="2.1" strokeLinecap="round" fill="none" />;
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`animate-coach-float shrink-0 ${className}`}
      aria-label={`Entrenador ${type} (${mood})`}
    >
      <rect width="64" height="64" rx="14" fill={p.bg} stroke={p.accent} strokeWidth="2.5" />

      {/* Ears by character */}
      {type === 'mouse' && (
        <>
          <circle cx="17" cy="21" r="9" fill={p.main} stroke="#262421" strokeWidth="2.2" />
          <circle cx="17" cy="21" r="4.8" fill={p.ear} />
          <circle cx="47" cy="21" r="9" fill={p.main} stroke="#262421" strokeWidth="2.2" />
          <circle cx="47" cy="21" r="4.8" fill={p.ear} />
        </>
      )}
      {type === 'cat' && (
        <>
          <path d="M14 28 L16 11 L28 21 Z" fill={p.main} stroke="#262421" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M50 28 L48 11 L36 21 Z" fill={p.main} stroke="#262421" strokeWidth="2.2" strokeLinejoin="round" />
        </>
      )}
      {type === 'owl' && (
        <>
          <path d="M16 24 L13 13 L25 20 Z" fill={p.ear} stroke="#262421" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M48 24 L51 13 L39 20 Z" fill={p.ear} stroke="#262421" strokeWidth="2.1" strokeLinejoin="round" />
        </>
      )}
      {type === 'fox' && (
        <>
          <path d="M13 28 L15 9 L29 21 Z" fill={p.main} stroke="#262421" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M51 28 L49 9 L35 21 Z" fill={p.main} stroke="#262421" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M16 24 L17 14 L25 21 Z" fill={p.ear} />
          <path d="M48 24 L47 14 L39 21 Z" fill={p.ear} />
        </>
      )}

      {/* Face */}
      <ellipse cx="32" cy="36.5" rx="18" ry="16.5" fill={p.main} stroke="#262421" strokeWidth="2.3" />

      {/* Coach hat / glasses */}
      {type === 'mouse' && (
        <path d="M23 19 L25 10 L29 15 L32 8 L35 15 L39 10 L41 19 Z" fill="#f5b942" stroke="#262421" strokeWidth="1.8" strokeLinejoin="round" />
      )}
      {type === 'owl' && (
        <>
          <circle cx="24.5" cy="34" r="7" stroke="#262421" strokeWidth="2" fill="none" />
          <circle cx="39.5" cy="34" r="7" stroke="#262421" strokeWidth="2" fill="none" />
          <path d="M31.5 34 H32.5" stroke="#262421" strokeWidth="2" />
        </>
      )}
      {type === 'fox' && (
        <path d="M18 19 Q32 10 46 19 L43 23 H21 Z" fill="#ffffff" stroke="#262421" strokeWidth="1.8" strokeLinejoin="round" />
      )}

      {/* Cheeks */}
      <ellipse cx="19.5" cy="40" rx="2.8" ry="1.8" fill="#f29e9e" opacity="0.55" />
      <ellipse cx="44.5" cy="40" rx="2.8" ry="1.8" fill="#f29e9e" opacity="0.55" />

      {renderEyes()}

      {/* Nose / beak */}
      {type === 'owl' ? (
        <path d="M29 38.5 L35 38.5 L32 42.5 Z" fill="#f5b942" stroke="#262421" strokeWidth="1.6" strokeLinejoin="round" />
      ) : (
        <ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#e58686" stroke="#262421" strokeWidth="1.5" />
      )}

      {renderMouth()}
    </svg>
  );
}
