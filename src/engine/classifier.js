/**
 * Clasificación de jugadas (estilo Chess.com) y cálculo de precisión (0-100%).
 * Compara la evaluación antes y después de cada jugada desde la perspectiva del jugador que movió.
 */

// Pequeño libro de aperturas en notación SAN separada por espacios
const OPENING_BOOK_LINES = [
  'e4 e5 Nf3 Nc6 Bb5',
  'e4 e5 Nf3 Nc6 Bc4 Bc5',
  'e4 e5 Nf3 Nc6 Bc4 Nf6',
  'e4 e5 Nf3 Nc6 d4 exd4',
  'e4 e5 Nf3 Nf6 Nxe5 d6',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4',
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4',
  'e4 e6 d4 d5 Nc3',
  'e4 e6 d4 d5 Nd2',
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4',
  'e4 d5 exd5 Qxd5 Nc3',
  'e4 g6 d4 Bg7 Nc3',
  'd4 d5 c4 e6 Nc3 Nf6',
  'd4 d5 c4 c6 Nf3 Nf6',
  'd4 d5 c4 dxc4 Nf3 Nf6',
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6',
  'd4 Nf6 c4 e6 Nc3 Bb4',
  'd4 Nf6 c4 e6 Nf3 b6',
  'd4 Nf6 Nf3 g6 Bf4',
  'd4 d5 Bf4 Nf6 e3',
  'c4 e5 Nc3 Nf6',
  'c4 c5 Nc3 Nc6',
  'Nf3 d5 d4 Nf6 c4',
  'Nf3 Nf6 g3 d5 Bg2',
];

const BOOK_SET = new Set();
for (const line of OPENING_BOOK_LINES) {
  const parts = line.split(' ');
  let acc = '';
  for (const mv of parts) {
    acc = acc ? `${acc} ${mv}` : mv;
    BOOK_SET.add(acc);
  }
}

export function isBookMove(sanHistory) {
  if (!sanHistory || sanHistory.length === 0 || sanHistory.length > 10) return false;
  return BOOK_SET.has(sanHistory.join(' '));
}

/** Convierte centipeones a probabilidad esperada de victoria (0 a 100%). */
export function cpToWinProb(cp) {
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

/**
 * Clasifica una jugada comparando scoreBefore y scoreAfter (ambos en centipeones desde blancas).
 */
export function classifyMove({
  color,
  scoreBeforeWhite,
  scoreAfterWhite,
  playedUci,
  bestUciBefore,
  isSacrifice = false,
  sanHistory = [],
  isCheckmate = false,
}) {
  if (isCheckmate) {
    return { key: 'best', cpLoss: 0, winDrop: 0 };
  }

  if (isBookMove(sanHistory)) {
    return { key: 'book', cpLoss: 0, winDrop: 0 };
  }

  const sign = color === 'w' ? 1 : -1;
  const beforeSide = sign * scoreBeforeWhite;
  const afterSide = sign * scoreAfterWhite;
  const cpLoss = Math.max(0, Math.round(beforeSide - afterSide));

  const winBefore = cpToWinProb(beforeSide);
  const winAfter = cpToWinProb(afterSide);
  const winDrop = Math.max(0, winBefore - winAfter);

  const matchesBest = bestUciBefore && playedUci && playedUci.slice(0, 4) === bestUciBefore.slice(0, 4);

  if (matchesBest && isSacrifice && afterSide >= -20) {
    return { key: 'brilliant', cpLoss: 0, winDrop: 0 };
  }

  if (matchesBest || (cpLoss <= 15 && winDrop <= 1.5)) {
    return { key: 'best', cpLoss, winDrop };
  }

  if (cpLoss <= 35 && winDrop <= 3.5) {
    return { key: 'great', cpLoss, winDrop };
  }

  if (cpLoss <= 65 && winDrop <= 7) {
    return { key: 'good', cpLoss, winDrop };
  }

  if (cpLoss <= 120 || winDrop <= 12) {
    return { key: 'inaccuracy', cpLoss, winDrop };
  }

  if (cpLoss <= 240 || winDrop <= 22) {
    return { key: 'mistake', cpLoss, winDrop };
  }

  return { key: 'blunder', cpLoss, winDrop };
}

/**
 * Calcula la precisión global (0 - 100%) estilo Chess.com a partir de la pérdida de probabilidad de victoria.
 */
export function calculateAccuracy(moveEvals, color) {
  const playerMoves = (moveEvals || []).filter((m) => m.color === color && m.key !== 'book');
  if (playerMoves.length === 0) return 100;

  let sum = 0;
  for (const m of playerMoves) {
    const drop = m.winDrop ?? 0;
    const acc = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
    sum += Math.max(0, Math.min(100, acc));
  }

  return Math.round((sum / playerMoves.length) * 10) / 10;
}

/** Formatea una evaluación en centipeones o mate para mostrar en la barra vertical. */
export function formatEvalLabel(scoreCp, mate) {
  if (mate !== null && mate !== undefined) {
    if (mate === 0) return '#';
    return mate > 0 ? `M${mate}` : `-M${Math.abs(mate)}`;
  }
  const pawns = scoreCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}
