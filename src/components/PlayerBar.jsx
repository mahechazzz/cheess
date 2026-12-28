import React from 'react';
import { Clock } from 'lucide-react';
import { BotAvatar, PlayerAvatar } from './CheessLogo';
import { ChessPiece } from './ChessPieces';

export function formatClock(ms) {
  if (ms === null || ms === undefined) return '∞';
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Barra compacta superior/inferior del tablero, fiel a la referencia visual:
 * Avatar cuadrado redondeado + Nombre + Badge ELO a la izquierda,
 * y reloj en cápsula redondeada con icono de cronómetro a la derecha.
 */
export function PlayerBar({
  name = 'Cheess',
  elo = 1200,
  isBot = false,
  avatarStyle = 'cheess',
  avatarUrl = null,
  isGoldenBadge = false,
  timeMs = 600000,
  isActive = false,
  isLowTime = false,
  capturedPieces = [],
  materialDiff = 0,
  pieceTheme = 'cheess',
  capturedColor = 'w',
  unlimited = false,
  statusTag = null,
}) {
  return (
    <div className="flex items-center justify-between gap-2 w-full py-1.5 px-0.5 select-none">
      {/* Izquierda: Avatar + Nombre + Badge ELO + Piezas capturadas */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl overflow-hidden shrink-0 border transition-all ${
            isActive ? 'border-[#f5b942] shadow-[0_0_12px_rgba(245,185,66,0.35)]' : 'border-white/10'
          }`}
        >
          {avatarUrl && avatarUrl.startsWith('http') ? (
            <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
          ) : isBot ? (
            <BotAvatar style={avatarStyle} size={40} className="w-full h-full" />
          ) : (
            <PlayerAvatar size={40} className="w-full h-full" />
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-[15px] text-[#f2eee7] truncate leading-tight">
              {name}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide leading-tight shrink-0 ${
                isGoldenBadge
                  ? 'bg-[#f5b942] text-[#262421]'
                  : 'bg-[#464441] text-[#d5d1ca]'
              }`}
            >
              {elo}
            </span>
            {statusTag && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 text-[#c9c4bc] shrink-0">
                {statusTag}
              </span>
            )}
          </div>

          {/* Capturas y ventaja material */}
          <div className="flex items-center gap-0.5 h-4 mt-0.5">
            {capturedPieces.map((t, idx) => (
              <div key={`${t}-${idx}`} className="w-3.5 h-3.5 -mr-1 opacity-90">
                <ChessPiece type={t} color={capturedColor} theme={pieceTheme} />
              </div>
            ))}
            {materialDiff > 0 && (
              <span className="text-[10px] font-semibold text-[#b8b3aa] ml-2">
                +{materialDiff}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Derecha: Cápsula del reloj */}
      <div
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-mono text-[15px] font-bold tracking-wider transition-all shrink-0 border ${
          isLowTime && isActive
            ? 'bg-[#b33935] text-white border-[#ef5350] animate-pulse'
            : isActive
            ? 'bg-[#eceae4] text-[#262421] border-white/80 shadow-md'
            : 'bg-[#464441] text-[#d9d5ce] border-white/10'
        }`}
      >
        <Clock className={`w-4 h-4 ${isActive && !isLowTime ? 'text-[#262421]' : 'opacity-80'}`} strokeWidth={2.2} />
        <span className="tabular-nums">{unlimited ? '∞' : formatClock(timeMs)}</span>
      </div>
    </div>
  );
}
