import React from 'react';
import { formatEvalLabel } from '../engine/classifier';

/**
 * Barra de evaluación vertical en vivo (Stockfish).
 */
export function EvalBar({ scoreCp = 0, mate = null, flipped = false }) {
  // Convertimos centipeones a porcentaje visual para blancas (5% a 95%)
  let whitePct = 50;
  if (mate !== null && mate !== undefined) {
    whitePct = mate >= 0 ? 100 : 0;
  } else {
    const clamped = Math.max(-900, Math.min(900, scoreCp));
    whitePct = 50 + (50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1));
    whitePct = Math.max(5, Math.min(95, whitePct));
  }

  const label = formatEvalLabel(scoreCp, mate);
  const whiteWinning = mate !== null ? mate >= 0 : scoreCp >= 0;

  return (
    <div
      className="relative w-6 sm:w-7 rounded-md overflow-hidden select-none shrink-0 bg-[#3a3733] border border-white/10 shadow-inner flex flex-col"
      title={`Evaluación: ${label}`}
      aria-label={`Evaluación ${label}`}
    >
      {/* Mitad superior cuando blancas abajo = negras */}
      <div
        className="w-full transition-all duration-500 ease-out"
        style={{
          height: `${flipped ? whitePct : 100 - whitePct}%`,
          backgroundColor: flipped ? '#f2ead3' : '#2f2d2a',
        }}
      />
      {/* Mitad inferior */}
      <div
        className="w-full flex-1 transition-all duration-500 ease-out"
        style={{
          backgroundColor: flipped ? '#2f2d2a' : '#f2ead3',
        }}
      />

      {/* Etiqueta numérica */}
      <span
        className={`absolute left-0 right-0 text-center text-[9px] sm:text-[10px] font-bold tracking-tight leading-none pointer-events-none ${
          whiteWinning
            ? flipped
              ? 'top-1.5 text-[#262421]'
              : 'bottom-1.5 text-[#262421]'
            : flipped
            ? 'bottom-1.5 text-[#f2ead3]'
            : 'top-1.5 text-[#f2ead3]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
