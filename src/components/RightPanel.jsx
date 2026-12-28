import React, { useEffect, useRef } from 'react';
import {
  Flag,
  Handshake,
  RotateCcw,
  RefreshCw,
  PlusCircle,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Undo2,
  Share2,
  Cpu,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import { CONFIG } from '../config/config';
import { CoachAvatar } from './CoachAvatar';

export function RightPanel({
  mode,
  selectedCoach,
  coachState,
  moveHistory = [],
  moveEvals = [],
  currentPly,
  isReviewMode,
  isGameOver,
  gameResult,
  accuracyWhite,
  accuracyBlack,
  engineType,
  isThinking,
  onlineRoomCode,
  onlineStatus,
  onlinePeersCount,
  onNewGame,
  onFlipBoard,
  onUndo,
  onResign,
  onOfferDraw,
  onJumpToPly,
  onExitReview,
  onCopyPgn,
  onCopyRoomLink,
  onOpenSettings,
}) {
  const historyEndRef = useRef(null);

  useEffect(() => {
    if (!isReviewMode && historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [moveHistory.length, isReviewMode]);

  // Agrupamos jugadas en pares [blancas, negras]
  const rows = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    rows.push({
      num: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      whitePly: i + 1,
      whiteEval: moveEvals[i] || null,
      black: moveHistory[i + 1] || null,
      blackPly: i + 2,
      blackEval: moveEvals[i + 1] || null,
    });
  }

  const renderBadgeDot = (evalItem) => {
    if (!evalItem) return null;
    const b = CONFIG.moveBadges[evalItem.key];
    if (!b) return null;
    return (
      <span
        className="ml-1 inline-flex items-center justify-center px-1 rounded text-[10px] font-extrabold leading-tight"
        style={{ backgroundColor: b.bg, color: b.text }}
        title={`${b.label}${evalItem.cpLoss ? ` (-${evalItem.cpLoss} cp)` : ''}`}
      >
        {b.symbol}
      </span>
    );
  };

  return (
    <aside className="w-full lg:w-[340px] xl:w-[368px] shrink-0 bg-[#302e2b] border border-white/8 rounded-2xl flex flex-col overflow-hidden shadow-xl max-h-[640px] lg:max-h-[calc(100vh-2.5rem)]">
      {/* Cabecera del panel */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 bg-[#2a2825]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-[#f2eee7]">
            {isReviewMode
              ? 'Modo Revisión'
              : mode === 'coach'
              ? `Entrenador: ${selectedCoach?.name || 'Cheess'}`
              : mode === 'online'
              ? 'Sala Online'
              : mode === 'local'
              ? 'En Persona'
              : 'Partida vs Bot'}
          </span>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/8 text-[#bfb9b0]"
            title={engineType === 'stockfish' ? 'Motor Stockfish.js WASM activo' : 'Evaluador local Cheess activo'}
          >
            <Cpu className="w-3 h-3 text-[#f5b942]" />
            {engineType === 'stockfish' ? 'Stockfish' : 'Cheess AI'}
          </span>
        </div>

        <button
          onClick={onNewGame}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-bold transition-colors cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Nueva
        </button>
      </div>

      {/* Info de sala online si aplica */}
      {mode === 'online' && onlineRoomCode && (
        <div className="px-4 py-2.5 bg-[#252320] border-b border-white/8 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-[#9e9a93]">
              Código: <span className="font-mono font-bold text-[#f5b942] tracking-wider">{onlineRoomCode}</span>
            </div>
            <div className="text-[10px] text-[#81b64c] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#81b64c]" />
              {onlineStatus === 'SUBSCRIBED'
                ? `${onlinePeersCount} jugador(es) en sala`
                : 'Conectando / Modo demostración'}
            </div>
          </div>
          <button
            onClick={onCopyRoomLink}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3c3935] hover:bg-[#4a4640] text-xs font-semibold text-[#eae6e0] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Enlace
          </button>
        </div>
      )}

      {/* Entrenador de IA / Globo de diálogo */}
      <div className="px-4 py-3 border-b border-white/8 bg-[#2c2a27] flex items-start gap-3">
        <CoachAvatar
          type={selectedCoach?.avatarType || 'mouse'}
          mood={isThinking ? 'thinking' : coachState?.mood || 'happy'}
          size={48}
        />
        <div className="flex-1 bg-[#393632] rounded-2xl rounded-tl-sm px-3.5 py-2.5 border border-white/8 shadow-sm">
          <div className="flex items-center justify-between mb-0.5">
            <span className="text-[11px] font-bold text-[#f5b942]">
              {selectedCoach?.name || 'Profe Cheess'}
            </span>
            {isThinking && (
              <span className="text-[10px] text-[#9e9a93] animate-pulse">Calculando...</span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#e8e3db]">
            {coachState?.message || '¡Haz tu primera jugada para empezar!'}
          </p>
        </div>
      </div>

      {/* Resumen de Precisión al terminar o revisar */}
      {(isGameOver || isReviewMode) && (
        <div className="px-4 py-2.5 border-b border-white/8 bg-[#282623]">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#f5b942] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {gameResult?.title || 'Resumen de Precisión'}
            </span>
            {isReviewMode && (
              <button
                onClick={onExitReview}
                className="text-[11px] text-[#9e9a93] hover:text-white underline cursor-pointer"
              >
                Salir
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#36332f] px-3 py-2 flex items-center justify-between border border-white/6">
              <span className="text-[11px] text-[#c7c2b9]">Blancas</span>
              <span className="text-sm font-extrabold text-[#f2ead3] tabular-nums">
                {accuracyWhite !== null && accuracyWhite !== undefined ? `${accuracyWhite}%` : '—'}
              </span>
            </div>
            <div className="rounded-xl bg-[#36332f] px-3 py-2 flex items-center justify-between border border-white/6">
              <span className="text-[11px] text-[#c7c2b9]">Negras</span>
              <span className="text-sm font-extrabold text-[#f5b942] tabular-nums">
                {accuracyBlack !== null && accuracyBlack !== undefined ? `${accuracyBlack}%` : '—'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Historial de jugadas (SAN) */}
      <div className="flex-1 overflow-y-auto px-2 py-2 min-h-[170px]">
        {rows.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 text-[#8a857e]">
            <p className="text-xs font-medium">Aún no hay jugadas.</p>
            <p className="text-[11px] mt-1">Arrastra o haz clic en una pieza para comenzar.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {rows.map((row) => (
              <div
                key={row.num}
                className={`grid grid-cols-[36px_1fr_1fr] items-center rounded-lg text-xs font-medium ${
                  row.num % 2 === 0 ? 'bg-white/[0.02]' : ''
                }`}
              >
                <span className="text-[#858079] text-center font-mono text-[11px] py-1.5">
                  {row.num}.
                </span>
                <button
                  onClick={() => onJumpToPly(row.whitePly)}
                  className={`flex items-center px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                    currentPly === row.whitePly
                      ? 'bg-[#f5b942]/20 text-[#f5b942] font-bold'
                      : 'text-[#eae6e0] hover:bg-white/8'
                  }`}
                >
                  <span className="font-mono">{row.white}</span>
                  {renderBadgeDot(row.whiteEval)}
                </button>
                {row.black ? (
                  <button
                    onClick={() => onJumpToPly(row.blackPly)}
                    className={`flex items-center px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                      currentPly === row.blackPly
                        ? 'bg-[#f5b942]/20 text-[#f5b942] font-bold'
                        : 'text-[#eae6e0] hover:bg-white/8'
                    }`}
                  >
                    <span className="font-mono">{row.black}</span>
                    {renderBadgeDot(row.blackEval)}
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
            <div ref={historyEndRef} />
          </div>
        )}
      </div>

      {/* Navegación jugada a jugada (Revisión) */}
      <div className="px-3 py-2 border-t border-white/8 bg-[#282623] flex items-center justify-between gap-1">
        <button
          onClick={() => onJumpToPly(0)}
          disabled={currentPly <= 0}
          className="flex-1 py-1.5 rounded-lg bg-[#383531] hover:bg-[#46423d] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
          title="Inicio"
        >
          <ChevronFirst className="w-4 h-4" />
        </button>
        <button
          onClick={() => onJumpToPly(Math.max(0, currentPly - 1))}
          disabled={currentPly <= 0}
          className="flex-1 py-1.5 rounded-lg bg-[#383531] hover:bg-[#46423d] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
          title="Jugada anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => onJumpToPly(Math.min(moveHistory.length, currentPly + 1))}
          disabled={currentPly >= moveHistory.length}
          className="flex-1 py-1.5 rounded-lg bg-[#383531] hover:bg-[#46423d] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
          title="Jugada siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => onJumpToPly(moveHistory.length)}
          disabled={currentPly >= moveHistory.length}
          className="flex-1 py-1.5 rounded-lg bg-[#383531] hover:bg-[#46423d] disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
          title="Última jugada"
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>

      {/* Controles principales de partida */}
      <div className="px-3 py-2.5 border-t border-white/8 bg-[#23211e] grid grid-cols-5 gap-1.5">
        <button
          onClick={onFlipBoard}
          className="py-2 rounded-lg bg-[#35322e] hover:bg-[#44403b] text-[#ded9d1] flex items-center justify-center transition-colors cursor-pointer"
          title="Girar tablero"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button
          onClick={onUndo}
          disabled={isGameOver || isReviewMode || moveHistory.length === 0 || mode === 'online'}
          className="py-2 rounded-lg bg-[#35322e] hover:bg-[#44403b] disabled:opacity-35 text-[#ded9d1] flex items-center justify-center transition-colors cursor-pointer"
          title="Deshacer jugada"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={onOfferDraw}
          disabled={isGameOver || isReviewMode}
          className="py-2 rounded-lg bg-[#35322e] hover:bg-[#44403b] disabled:opacity-35 text-[#ded9d1] flex items-center justify-center transition-colors cursor-pointer"
          title="Ofrecer tablas"
        >
          <Handshake className="w-4 h-4" />
        </button>
        <button
          onClick={onResign}
          disabled={isGameOver || isReviewMode}
          className="py-2 rounded-lg bg-[#35322e] hover:bg-[#b33935] disabled:opacity-35 text-[#ded9d1] flex items-center justify-center transition-colors cursor-pointer"
          title="Rendirse"
        >
          <Flag className="w-4 h-4" />
        </button>
        <button
          onClick={onCopyPgn}
          className="py-2 rounded-lg bg-[#35322e] hover:bg-[#44403b] text-[#ded9d1] flex items-center justify-center transition-colors cursor-pointer"
          title="Copiar PGN"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
