import { Chess } from 'chess.js';
import { CONFIG } from '../config/config';

/**
 * Motor de ajedrez Cheess:
 * 1. Intenta cargar Stockfish.js real (Web Worker vía CDN) con protocolo UCI.
 * 2. Si el navegador está offline o el CDN es bloqueado por CORS/COEP, cambia
 *    automáticamente a un evaluador alfa-beta local con tablas posicionales (PST)
 *    para garantizar que los bots, la barra de evaluación y la precisión funcionen siempre.
 */

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PST = {
  p: [
    0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5,  5, 10, 27, 27, 10,  5,  5,
    0,  0,  0, 24, 24,  0,  0,  0,
    5, -5,-10,  0,  0,-10, -5,  5,
    5, 10, 10,-20,-20, 10, 10,  5,
    0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
   -50,-40,-30,-30,-30,-30,-40,-50,
   -40,-20,  0,  0,  0,  0,-20,-40,
   -30,  0, 10, 15, 15, 10,  0,-30,
   -30,  5, 15, 20, 20, 15,  5,-30,
   -30,  0, 15, 20, 20, 15,  0,-30,
   -30,  5, 10, 15, 15, 10,  5,-30,
   -40,-20,  0,  5,  5,  0,-20,-40,
   -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
   -20,-10,-10,-10,-10,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5, 10, 10,  5,  0,-10,
   -10,  5,  5, 10, 10,  5,  5,-10,
   -10,  0, 10, 10, 10, 10,  0,-10,
   -10, 10, 10, 10, 10, 10, 10,-10,
   -10,  5,  0,  0,  0,  0,  5,-10,
   -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
    0,  0,  0,  0,  0,  0,  0,  0,
    5, 10, 10, 10, 10, 10, 10,  5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
   -5,  0,  0,  0,  0,  0,  0, -5,
    0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
   -20,-10,-10, -5, -5,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5,  5,  5,  5,  0,-10,
    -5,  0,  5,  5,  5,  5,  0, -5,
     0,  0,  5,  5,  5,  5,  0, -5,
   -10,  5,  5,  5,  5,  5,  0,-10,
   -10,  0,  5,  0,  0,  0,  0,-10,
   -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -20,-30,-30,-40,-40,-30,-30,-20,
   -10,-20,-20,-20,-20,-20,-20,-10,
    20, 20,  0,  0,  0,  0, 20, 20,
    20, 30, 10,  0,  0, 10, 30, 20,
  ],
};

/** Evaluación estática en centipeones desde la perspectiva de las BLANCAS. */
export function evaluateBoardStatic(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = PIECE_VALUES[piece.type] || 0;
      const pstIdx = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const posBonus = (PST[piece.type] && PST[piece.type][pstIdx]) || 0;
      score += piece.color === 'w' ? base + posBonus : -(base + posBonus);
    }
  }

  return score;
}

function orderMoves(moves) {
  return moves.sort((a, b) => {
    const scoreA = (a.captured ? PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece] : 0) + (a.promotion ? 800 : 0) + (a.san?.includes('+') ? 50 : 0);
    const scoreB = (b.captured ? PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece] : 0) + (b.promotion ? 800 : 0) + (b.san?.includes('+') ? 50 : 0);
    return scoreB - scoreA;
  });
}

function negamax(chess, depth, alpha, beta, colorSign) {
  if (depth === 0 || chess.isGameOver()) {
    return colorSign * evaluateBoardStatic(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  let best = -Infinity;

  for (const move of moves) {
    chess.move(move);
    const val = -negamax(chess, depth - 1, -beta, -alpha, -colorSign);
    chess.undo();
    if (val > best) best = val;
    if (val > alpha) alpha = val;
    if (alpha >= beta) break;
  }

  return best;
}

/** Búsqueda local de respaldo (rápida y determinista). */
function localAnalyze(fen, { depth = 2, blunderChance = 0 } = {}) {
  const chess = new Chess(fen);
  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) {
    return { bestMove: null, scoreCp: evaluateBoardStatic(chess), mate: chess.isCheckmate() ? 0 : null, engine: 'local' };
  }

  const colorSign = chess.turn() === 'w' ? 1 : -1;
  const effectiveDepth = Math.min(Math.max(depth, 1), 2);
  const scored = [];

  for (const move of moves) {
    chess.move(move);
    const val = -negamax(chess, effectiveDepth - 1, -Infinity, Infinity, -colorSign);
    chess.undo();
    scored.push({
      move,
      uci: `${move.from}${move.to}${move.promotion || ''}`,
      scoreFromSide: val,
      scoreWhite: colorSign * val,
    });
  }

  scored.sort((a, b) => b.scoreFromSide - a.scoreFromSide);

  let chosen = scored[0];
  if (blunderChance > 0 && scored.length > 2 && Math.random() < blunderChance) {
    const pickIdx = Math.min(scored.length - 1, 1 + Math.floor(Math.random() * Math.min(4, scored.length - 1)));
    chosen = scored[pickIdx];
  }

  const whiteScore = scored[0].scoreWhite;
  const isMate = Math.abs(whiteScore) > 90000;
  return {
    bestMove: chosen.uci,
    scoreCp: isMate ? (whiteScore > 0 ? 10000 : -10000) : Math.round(whiteScore),
    mate: isMate ? (whiteScore > 0 ? 1 : -1) : null,
    engine: 'local',
  };
}

class StockfishService {
  constructor() {
    this.worker = null;
    this.ready = false;
    this.failed = false;
    this.initPromise = null;
    this.currentResolve = null;
    this.lastScoreCp = 0;
    this.lastMate = null;
  }

  async init() {
    if (this.ready) return true;
    if (this.failed) return false;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve) => {
      if (typeof Worker === 'undefined') {
        this.failed = true;
        resolve(false);
        return;
      }

      const timeout = setTimeout(() => {
        if (!this.ready) {
          this.failed = true;
          this.dispose();
          resolve(false);
        }
      }, 1500);

      try {
        const blobCode = `
          try {
            importScripts('${CONFIG.stockfish.cdnUrl}');
          } catch (e) {
            try {
              importScripts('${CONFIG.stockfish.backupCdnUrl}');
            } catch (e2) {
              postMessage('__CHEESS_SF_LOAD_ERROR__');
            }
          }
        `;
        const blob = new Blob([blobCode], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(blob);
        this.worker = new Worker(workerUrl);

        this.worker.onmessage = (event) => {
          const line = typeof event.data === 'string' ? event.data : '';
          if (line === '__CHEESS_SF_LOAD_ERROR__') {
            clearTimeout(timeout);
            this.failed = true;
            this.dispose();
            resolve(false);
            return;
          }
          if (line === 'uciok') {
            this.worker?.postMessage('isready');
          } else if (line === 'readyok') {
            if (!this.ready) {
              clearTimeout(timeout);
              this.ready = true;
              resolve(true);
            }
          } else if (line.startsWith('info ')) {
            this._parseInfoLine(line);
          } else if (line.startsWith('bestmove ')) {
            const parts = line.split(/\s+/);
            const bestMove = parts[1] && parts[1] !== '(none)' ? parts[1] : null;
            if (this.currentResolve) {
              const fn = this.currentResolve;
              this.currentResolve = null;
              fn({
                bestMove,
                scoreCp: this.lastScoreCp,
                mate: this.lastMate,
                engine: 'stockfish',
              });
            }
          }
        };

        this.worker.onerror = () => {
          clearTimeout(timeout);
          this.failed = true;
          this.dispose();
          resolve(false);
        };

        this.worker.postMessage('uci');
      } catch {
        clearTimeout(timeout);
        this.failed = true;
        resolve(false);
      }
    });

    return this.initPromise;
  }

  _parseInfoLine(line) {
    const mateMatch = line.match(/score mate (-?\d+)/);
    if (mateMatch) {
      this.lastMate = parseInt(mateMatch[1], 10);
      this.lastScoreCp = this.lastMate >= 0 ? 10000 : -10000;
      return;
    }
    const cpMatch = line.match(/score cp (-?\d+)/);
    if (cpMatch) {
      this.lastMate = null;
      this.lastScoreCp = parseInt(cpMatch[1], 10);
    }
  }

  /**
   * Analiza una posición FEN y devuelve { bestMove, scoreCp (perspectiva blancas), mate, engine }.
   */
  async analyze(fen, { depth = 8, movetime = 450, skillLevel = 20, blunderChance = 0 } = {}) {
    const isWhiteTurn = fen.split(' ')[1] === 'w';

    // Para bots de nivel muy bajo con probabilidad de error, usamos el evaluador local con ruido controlado
    if (blunderChance > 0 && Math.random() < blunderChance) {
      return localAnalyze(fen, { depth: 1, blunderChance: 0.9 });
    }

    const ok = await this.init();
    if (!ok || !this.worker) {
      return localAnalyze(fen, { depth: Math.min(2, depth), blunderChance });
    }

    return new Promise((resolve) => {
      if (this.currentResolve) {
        this.worker.postMessage('stop');
        const prev = this.currentResolve;
        this.currentResolve = null;
        prev({ bestMove: null, scoreCp: this.lastScoreCp, mate: this.lastMate, engine: 'stockfish' });
      }

      this.lastScoreCp = 0;
      this.lastMate = null;

      const guardTimer = setTimeout(() => {
        if (this.currentResolve) {
          this.worker?.postMessage('stop');
          const fn = this.currentResolve;
          this.currentResolve = null;
          fn(localAnalyze(fen, { depth: 2, blunderChance }));
        }
      }, Math.max(2500, movetime + 2000));

      this.currentResolve = (res) => {
        clearTimeout(guardTimer);
        // Stockfish reporta score relativo al turno; normalizamos a perspectiva BLANCAS
        const scoreWhite = isWhiteTurn ? res.scoreCp : -res.scoreCp;
        const mateWhite = res.mate === null ? null : isWhiteTurn ? res.mate : -res.mate;
        resolve({
          ...res,
          scoreCp: scoreWhite,
          mate: mateWhite,
        });
      };

      const clampedSkill = Math.max(0, Math.min(20, skillLevel));
      this.worker.postMessage(`setoption name Skill Level value ${clampedSkill}`);
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${Math.min(14, Math.max(1, depth))} movetime ${movetime}`);
    });
  }

  getEngineType() {
    return this.ready ? 'stockfish' : 'local';
  }

  dispose() {
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // noop
      }
      this.worker = null;
    }
    this.ready = false;
  }
}

export const stockfishService = new StockfishService();
