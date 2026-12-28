import React, { useState, useRef, useMemo, useCallback } from 'react';
import { ChessPiece } from './ChessPieces';
import { CONFIG } from '../config/config';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

/**
 * Posiciones fijas de los agujeros de queso sutiles (fiel a la imagen de referencia).
 * Incluye pequeños hoyos redondos y dos sutiles siluetas de ratón en a6 y h3.
 */
const CHEESE_HOLES = {
  a6: [{ cx: 18, cy: 26, r: 9 }, { cx: 10, cy: 17, r: 4.5 }, { cx: 26, cy: 17, r: 4.5 }],
  c6: [{ cx: 28, cy: 36, r: 12 }, { cx: 56, cy: 52, r: 5.5 }, { cx: 60, cy: 24, r: 3.8 }],
  f5: [{ cx: 58, cy: 32, r: 10.5 }, { cx: 34, cy: 48, r: 6 }, { cx: 56, cy: 66, r: 4 }],
  g4: [{ cx: 50, cy: 58, r: 12.5 }, { cx: 22, cy: 26, r: 5 }, { cx: 64, cy: 20, r: 4.2 }],
  b3: [{ cx: 26, cy: 28, r: 6.5 }, { cx: 62, cy: 64, r: 9.5 }],
  d3: [{ cx: 30, cy: 62, r: 9 }, { cx: 64, cy: 28, r: 4.5 }],
  h3: [{ cx: 70, cy: 68, r: 8.5 }, { cx: 62, cy: 59, r: 4.2 }, { cx: 78, cy: 59, r: 4.2 }],
};

function CheeseHolesSvg({ square }) {
  const holes = CHEESE_HOLES[square];
  if (!holes) return null;
  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {holes.map((h, i) => (
        <g key={i}>
          <circle cx={h.cx} cy={h.cy} r={h.r} fill="#d89226" opacity="0.24" />
          <circle cx={h.cx - h.r * 0.14} cy={h.cy - h.r * 0.14} r={h.r * 0.85} fill="#e8ab3f" opacity="0.45" />
          <circle cx={h.cx + h.r * 0.25} cy={h.cy + h.r * 0.25} r={h.r * 0.65} fill="#f9d988" opacity="0.32" />
        </g>
      ))}
    </svg>
  );
}

/** Esquina decorativa tallada sutil para el marco de madera. */
function WoodCornerFlourish({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`w-5 h-5 sm:w-6 sm:h-6 pointer-events-none opacity-35 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 28 V10 C4 6.5 6.5 4 10 4 H28" stroke="#2f1706" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 14 C9 11 11 9 14 9" stroke="#e4b37a" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="9.5" cy="9.5" r="1.4" fill="#2f1706" />
    </svg>
  );
}

/**
 * Tablero interactivo Cheess:
 * - Drag & drop + clic-a-clic
 * - Premoves
 * - Flechas y casillas resaltadas con clic derecho
 * - Coordenadas discretas dentro del marco de madera
 * - Badge de clasificación de jugada sobre la casilla de destino
 */
export function CheeseBoard({
  chess,
  fen,
  flipped = false,
  boardTheme = CONFIG.boardThemes[0],
  pieceTheme = 'cheess',
  lastMove = null,
  selectedSquare = null,
  legalTargets = [],
  premove = null,
  checkSquare = null,
  lastMoveBadge = null,
  showCoordinates = true,
  showLegalMoves = true,
  showMoveBadges = true,
  disabled = false,
  onSquareClick,
  onPieceDrop,
}) {
  const boardRef = useRef(null);
  const [dragging, setDragging] = useState(null); // { square, piece, x, y }
  const [arrows, setArrows] = useState([]); // [{ from, to }]
  const [rightHighlights, setRightHighlights] = useState({}); // { sq: true }
  const rightDragStart = useRef(null);

  const files = useMemo(() => (flipped ? [...FILES].reverse() : FILES), [flipped]);
  const ranks = useMemo(() => (flipped ? [...RANKS].reverse() : RANKS), [flipped]);

  const boardMatrix = useMemo(() => chess.board(), [chess, fen]);

  const getSquareFromPoint = useCallback(
    (clientX, clientY) => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
      const col = Math.floor((x / rect.width) * 8);
      const row = Math.floor((y / rect.height) * 8);
      const file = files[col];
      const rank = ranks[row];
      return file && rank ? `${file}${rank}` : null;
    },
    [files, ranks]
  );

  const getSquareCenterPct = useCallback(
    (sq) => {
      const col = files.indexOf(sq[0]);
      const row = ranks.indexOf(sq[1]);
      if (col < 0 || row < 0) return null;
      return { x: (col + 0.5) * 12.5, y: (row + 0.5) * 12.5 };
    },
    [files, ranks]
  );

  const handlePointerDown = (e, sq, piece) => {
    if (e.button === 2) {
      e.preventDefault();
      rightDragStart.current = sq;
      return;
    }

    if (e.button !== 0) return;
    // Limpia anotaciones con clic izquierdo
    if (arrows.length > 0) setArrows([]);
    if (Object.keys(rightHighlights).length > 0) setRightHighlights({});

    if (disabled) return;

    if (piece) {
      setDragging({
        square: sq,
        piece,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      });
    }
    onSquareClick?.(sq);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dist = Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY);
    setDragging((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            moved: prev.moved || dist > 5,
          }
        : null
    );
  };

  const handlePointerUp = (e) => {
    if (e.button === 2) {
      const endSq = getSquareFromPoint(e.clientX, e.clientY);
      const startSq = rightDragStart.current;
      rightDragStart.current = null;
      if (!startSq || !endSq) return;

      if (startSq === endSq) {
        setRightHighlights((prev) => {
          const next = { ...prev };
          if (next[endSq]) delete next[endSq];
          else next[endSq] = true;
          return next;
        });
      } else {
        setArrows((prev) => {
          const exists = prev.find((a) => a.from === startSq && a.to === endSq);
          if (exists) return prev.filter((a) => !(a.from === startSq && a.to === endSq));
          return [...prev, { from: startSq, to: endSq }];
        });
      }
      return;
    }

    if (!dragging) return;
    const targetSq = getSquareFromPoint(e.clientX, e.clientY);
    const { square: fromSq, moved } = dragging;
    setDragging(null);

    if (moved && targetSq && targetSq !== fromSq) {
      onPieceDrop?.(fromSq, targetSq);
    }
  };

  const badgeInfo = lastMoveBadge && showMoveBadges ? CONFIG.moveBadges[lastMoveBadge.key] : null;

  return (
    <div
      className="relative w-full select-none touch-none"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        if (dragging) setDragging(null);
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Marco de madera redondeado */}
      <div
        className={`relative rounded-[14px] p-4 sm:p-5 ${boardTheme.frameClass || 'wood-frame'}`}
      >
        {/* Esquinas decorativas talladas (matching reference) */}
        <WoodCornerFlourish className="absolute top-0.5 left-0.5" />
        <WoodCornerFlourish className="absolute top-0.5 right-0.5 rotate-90" />
        <WoodCornerFlourish className="absolute bottom-0.5 left-0.5 -rotate-90" />
        <WoodCornerFlourish className="absolute bottom-0.5 right-0.5 rotate-180" />

        {/* Coordenadas verticales (8-1) discretas dentro del marco */}
        {showCoordinates && (
          <div className="absolute left-1 sm:left-1.5 top-4 sm:top-5 bottom-4 sm:bottom-5 flex flex-col justify-around items-center w-2.5 sm:w-3 pointer-events-none">
            {ranks.map((r) => (
              <span
                key={r}
                className="text-[9px] sm:text-[10px] font-semibold leading-none opacity-75"
                style={{ color: boardTheme.coordColor || '#e8c499' }}
              >
                {r}
              </span>
            ))}
          </div>
        )}

        {/* Coordenadas horizontales (a-h) discretas dentro del marco */}
        {showCoordinates && (
          <div className="absolute bottom-0.5 sm:bottom-1 left-4 sm:left-5 right-4 sm:right-5 flex justify-around items-center h-3 pointer-events-none">
            {files.map((f) => (
              <span
                key={f}
                className="text-[9px] sm:text-[10px] font-semibold leading-none opacity-75"
                style={{ color: boardTheme.coordColor || '#e8c499' }}
              >
                {f}
              </span>
            ))}
          </div>
        )}

        {/* Área 8x8 del tablero */}
        <div
          ref={boardRef}
          className="relative w-full aspect-square grid grid-cols-8 grid-rows-8 rounded-[3px] overflow-hidden border border-[#3d210b]/70 shadow-inner"
        >
          {ranks.map((rank, rowIdx) =>
            files.map((file, colIdx) => {
              const sq = `${file}${rank}`;
              const fileNum = FILES.indexOf(file);
              const rankNum = 8 - parseInt(rank, 10);
              const isLight = (fileNum + rankNum) % 2 === 0;
              const piece = boardMatrix[rankNum]?.[fileNum] || null;

              const isSelected = selectedSquare === sq;
              const isLastFrom = lastMove?.from === sq;
              const isLastTo = lastMove?.to === sq;
              const isPremoveFrom = premove?.from === sq;
              const isPremoveTo = premove?.to === sq;
              const isCheck = checkSquare === sq;
              const isLegalTarget = showLegalMoves && legalTargets.includes(sq);
              const isRightHighlighted = Boolean(rightHighlights[sq]);
              const isBeingDragged = dragging?.moved && dragging?.square === sq;

              const bg = isLight ? boardTheme.light : boardTheme.dark;

              return (
                <div
                  key={sq}
                  data-square={sq}
                  onPointerDown={(e) => handlePointerDown(e, sq, piece)}
                  className={`relative w-full h-full flex items-center justify-center cursor-pointer ${
                    isCheck ? 'square-in-check' : ''
                  }`}
                  style={{ backgroundColor: bg }}
                >
                  {/* Agujeros de queso en casillas claras seleccionadas */}
                  {isLight && boardTheme.hasCheeseHoles && <CheeseHolesSvg square={sq} />}

                  {/* Resaltados de última jugada */}
                  {(isLastFrom || isLastTo) && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: isLastTo
                          ? boardTheme.highlightTo
                          : boardTheme.highlightFrom,
                      }}
                    />
                  )}

                  {/* Resaltado de selección */}
                  {isSelected && (
                    <div className="absolute inset-0 pointer-events-none bg-[#fff3a1]/45 ring-2 ring-inset ring-[#f5b942]" />
                  )}

                  {/* Resaltado de premove */}
                  {(isPremoveFrom || isPremoveTo) && (
                    <div className="absolute inset-0 pointer-events-none bg-[#5c9ce6]/40 ring-2 ring-inset ring-[#74b9ff]" />
                  )}

                  {/* Resaltado clic derecho */}
                  {isRightHighlighted && (
                    <div className="absolute inset-0 pointer-events-none bg-[#eb6150]/55" />
                  )}

                  {/* Pieza */}
                  {piece && (
                    <div
                      className={`relative w-[88%] h-[88%] z-10 transition-opacity ${
                        isBeingDragged ? 'opacity-25' : 'opacity-100'
                      }`}
                    >
                      <ChessPiece type={piece.type} color={piece.color} theme={pieceTheme} />
                    </div>
                  )}

                  {/* Indicador de movimiento legal */}
                  {isLegalTarget && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                      {piece ? (
                        <div className="w-[88%] h-[88%] rounded-full border-[4px] sm:border-[5px] border-black/25" />
                      ) : (
                        <div className="w-[28%] h-[28%] rounded-full bg-black/24" />
                      )}
                    </div>
                  )}

                  {/* Badge de clasificación de jugada en la casilla de destino */}
                  {badgeInfo && lastMoveBadge?.to === sq && (
                    <div
                      className="absolute -top-0.5 -right-0.5 z-30 w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-extrabold text-white shadow-md border border-black/30 animate-badge-pop pointer-events-none"
                      style={{ backgroundColor: badgeInfo.color }}
                      title={badgeInfo.label}
                    >
                      {badgeInfo.symbol === '📖' ? '📖' : badgeInfo.symbol}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Capa SVG de flechas (clic derecho) */}
          {arrows.length > 0 && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full z-25 pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="cheess-arrow-head"
                  markerWidth="4"
                  markerHeight="4"
                  refX="2.4"
                  refY="2"
                  orient="auto"
                >
                  <polygon points="0 0, 4 2, 0 4" fill="rgba(245, 185, 66, 0.88)" />
                </marker>
              </defs>
              {arrows.map((a, idx) => {
                const start = getSquareCenterPct(a.from);
                const end = getSquareCenterPct(a.to);
                if (!start || !end) return null;
                return (
                  <line
                    key={`${a.from}-${a.to}-${idx}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke="rgba(245, 185, 66, 0.85)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    markerEnd="url(#cheess-arrow-head)"
                  />
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Pieza flotante durante el drag & drop */}
      {dragging?.moved && (
        <div
          className="fixed piece-dragging pointer-events-none"
          style={{
            width: Math.max(48, (boardRef.current?.clientWidth || 400) / 8),
            height: Math.max(48, (boardRef.current?.clientWidth || 400) / 8),
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.12)',
          }}
        >
          <ChessPiece
            type={dragging.piece.type}
            color={dragging.piece.color}
            theme={pieceTheme}
          />
        </div>
      )}
    </div>
  );
}
