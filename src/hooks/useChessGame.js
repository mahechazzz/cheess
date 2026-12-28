import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Chess } from 'chess.js';
import { CONFIG } from '../config/config';
import { stockfishService, evaluateBoardStatic, localAnalyze } from '../engine/stockfish';
import { classifyMove, calculateAccuracy } from '../engine/classifier';
import { getCoachReaction } from '../engine/coachLogic';
import { soundEngine } from '../lib/audio';
import { onlineRoom } from '../lib/realtime';
import { saveGameRecord } from '../lib/storage';

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function computeMaterial(chess) {
  const board = chess.board();
  const initial = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const countW = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const countB = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  let sumW = 0;
  let sumB = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq || sq.type === 'k') continue;
      if (sq.color === 'w') {
        countW[sq.type]++;
        sumW += PIECE_VALUES[sq.type];
      } else {
        countB[sq.type]++;
        sumB += PIECE_VALUES[sq.type];
      }
    }
  }

  const order = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite = [];
  const capturedByBlack = [];
  for (const t of order) {
    for (let i = 0; i < Math.max(0, initial[t] - countB[t]); i++) capturedByWhite.push(t);
    for (let i = 0; i < Math.max(0, initial[t] - countW[t]); i++) capturedByBlack.push(t);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    diffWhite: sumW - sumB,
    diffBlack: sumB - sumW,
  };
}

function findKingSquare(chess, color) {
  const board = chess.board();
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === 'k' && p.color === color) {
        return `${files[c]}${8 - r}`;
      }
    }
  }
  return null;
}

export function useChessGame({ settings, profile, onGameSaved }) {
  const chessRef = useRef(new Chess());
  const fullMovesRef = useRef([]); // Lista completa de jugadas { san, from, to, promotion, color, fenAfter }

  const [fen, setFen] = useState(chessRef.current.fen());
  const [mode, setMode] = useState('bot'); // 'bot' | 'coach' | 'online' | 'local'
  const [timeControl, setTimeControl] = useState(CONFIG.timeControls[3]); // 10+0 por defecto
  const [selectedBot, setSelectedBot] = useState(CONFIG.bots[2]); // Cheess 1200 por defecto
  const [selectedCoach, setSelectedCoach] = useState(CONFIG.coaches[0]);
  const [playerColor, setPlayerColor] = useState('w');
  const [flipped, setFlipped] = useState(false);

  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalTargets, setLegalTargets] = useState([]);
  const [premove, setPremove] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null);

  const [moveHistory, setMoveHistory] = useState([]); // SAN[]
  const [moveEvals, setMoveEvals] = useState([]); // [{ key, cpLoss, winDrop, color, to, scoreAfterWhite }]
  const [currentPly, setCurrentPly] = useState(0);
  const [lastMove, setLastMove] = useState(null);

  const [evalScore, setEvalScore] = useState(0);
  const [evalMate, setEvalMate] = useState(null);
  const [engineType, setEngineType] = useState('local');
  const [isThinking, setIsThinking] = useState(false);

  const [whiteTime, setWhiteTime] = useState(10 * 60 * 1000);
  const [blackTime, setBlackTime] = useState(10 * 60 * 1000);
  const [clockStarted, setClockStarted] = useState(false);

  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState(null); // { result: 'win'|'loss'|'draw', title, reason }
  const [isReviewMode, setIsReviewMode] = useState(false);

  const [coachState, setCoachState] = useState({
    mood: 'happy',
    message: '¡Hola! Soy Cheess. Haz tu primera jugada para comenzar la partida.',
  });

  const [onlineRoomCode, setOnlineRoomCode] = useState(null);
  const [onlineStatus, setOnlineStatus] = useState('idle');
  const [onlinePeersCount, setOnlinePeersCount] = useState(1);

  const lastSavedRef = useRef(false);
  const prevEvalRef = useRef({ scoreCp: 0, mate: null, bestMove: null });
  const executeMoveRef = useRef(null);

  // Sincroniza audio con ajustes
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Calcula el tablero que se muestra (si estamos en medio del historial o en vivo)
  const displayChess = useMemo(() => {
    const c = new Chess();
    const list = fullMovesRef.current;
    const target = Math.min(currentPly, list.length);
    for (let i = 0; i < target; i++) {
      try {
        c.move(list[i].san);
      } catch {
        break;
      }
    }
    return c;
  }, [fen, currentPly]);

  const material = useMemo(() => computeMaterial(displayChess), [displayChess]);
  const checkSquare = useMemo(() => {
    if (!displayChess.inCheck()) return null;
    return findKingSquare(displayChess, displayChess.turn());
  }, [displayChess]);

  const accuracyWhite = useMemo(() => calculateAccuracy(moveEvals, 'w'), [moveEvals]);
  const accuracyBlack = useMemo(() => calculateAccuracy(moveEvals, 'b'), [moveEvals]);

  const finishAndSaveGame = useCallback(
    async (resObj, explicitChess = null) => {
      setIsGameOver(true);
      setGameResult(resObj);
      setClockStarted(false);
      soundEngine.playGameOver();

      const coachReaction = getCoachReaction({
        isGameOver: true,
        result: resObj.result,
      });
      setCoachState(coachReaction);

      if (lastSavedRef.current) return;
      lastSavedRef.current = true;

      const c = explicitChess || chessRef.current;
      const oppName =
        mode === 'bot'
          ? selectedBot.name
          : mode === 'coach'
            ? selectedCoach.name
            : mode === 'online'
              ? 'Amigo Online'
              : 'Jugador 2';
      const oppElo =
        mode === 'bot'
          ? selectedBot.elo
          : mode === 'coach'
            ? selectedCoach.elo
            : 1200;

      const saved = await saveGameRecord(
        {
          pgn: c.pgn(),
          fen: c.fen(),
          result: resObj.result,
          termination: resObj.reason || resObj.title,
          player_color: playerColor,
          opponent_name: oppName,
          opponent_elo: oppElo,
          mode,
          time_control: timeControl.label,
          category: timeControl.category || 'rapid',
          accuracy_white: calculateAccuracy(moveEvals, 'w'),
          accuracy_black: calculateAccuracy(moveEvals, 'b'),
          moves_count: fullMovesRef.current.length,
          move_evals: moveEvals,
        },
        profile?.id
      );
      onGameSaved?.(saved);
    },
    [mode, selectedBot, selectedCoach, playerColor, timeControl, moveEvals, profile, onGameSaved]
  );

  // Reloj en vivo
  useEffect(() => {
    if (isGameOver || isReviewMode || !clockStarted || timeControl.minutes === 0) return;

    const timer = setInterval(() => {
      const turn = chessRef.current.turn();
      if (turn === 'w') {
        setWhiteTime((prev) => {
          const next = Math.max(0, prev - 200);
          if (next === 0) {
            const win = playerColor === 'b';
            finishAndSaveGame({
              result: mode === 'local' ? 'loss' : win ? 'win' : 'loss',
              title: '¡Tiempo agotado!',
              reason: 'Negras ganan por tiempo',
            });
          }
          return next;
        });
      } else {
        setBlackTime((prev) => {
          const next = Math.max(0, prev - 200);
          if (next === 0) {
            const win = playerColor === 'w';
            finishAndSaveGame({
              result: mode === 'local' ? 'win' : win ? 'win' : 'loss',
              title: '¡Tiempo agotado!',
              reason: 'Blancas ganan por tiempo',
            });
          }
          return next;
        });
      }
    }, 200);

    return () => clearInterval(timer);
  }, [isGameOver, isReviewMode, clockStarted, timeControl.minutes, playerColor, mode, finishAndSaveGame]);

  const checkEndConditions = useCallback(
    (chessInstance) => {
      if (!chessInstance.isGameOver()) return false;

      if (chessInstance.isCheckmate()) {
        const winnerColor = chessInstance.turn() === 'w' ? 'b' : 'w';
        const playerWon = mode === 'local' ? true : winnerColor === playerColor;
        finishAndSaveGame(
          {
            result: mode === 'local' ? (winnerColor === 'w' ? 'win' : 'loss') : playerWon ? 'win' : 'loss',
            title: '¡Jaque Mate!',
            reason: winnerColor === 'w' ? 'Ganan las blancas' : 'Ganan las negras',
          },
          chessInstance
        );
        return true;
      }

      let reason = 'Empate';
      if (chessInstance.isStalemate()) reason = 'Tablas por ahogado';
      else if (chessInstance.isThreefoldRepetition()) reason = 'Tablas por triple repetición';
      else if (chessInstance.isInsufficientMaterial()) reason = 'Tablas por material insuficiente';
      else if (chessInstance.isDraw()) reason = 'Tablas (regla de 50 movimientos)';

      finishAndSaveGame({ result: 'draw', title: '¡Tablas!', reason }, chessInstance);
      return true;
    },
    [mode, playerColor, finishAndSaveGame]
  );

  // Ejecuta una jugada real y lanza evaluación + clasificación
  const executeMove = useCallback(
    async ({ from, to, promotion = 'q', isRemote = false }) => {
      const chess = chessRef.current;
      if (isGameOver || isReviewMode) return false;

      // Guardamos el estado previo para clasificar la jugada
      const beforeFen = chess.fen();
      const prevEvalSnapshot = { ...prevEvalRef.current };
      const moverColor = chess.turn();

      let moveResult = null;
      try {
        moveResult = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      if (!moveResult) return false;

      // Incremento de reloj
      if (clockStarted && timeControl.increment > 0) {
        if (moverColor === 'w') setWhiteTime((t) => t + timeControl.increment * 1000);
        else setBlackTime((t) => t + timeControl.increment * 1000);
      }
      if (!clockStarted && timeControl.minutes > 0) {
        setClockStarted(true);
      }

      // Sonido real
      if (chess.inCheck()) soundEngine.playCheck();
      else if (moveResult.flags.includes('k') || moveResult.flags.includes('q')) soundEngine.playCastle();
      else if (moveResult.captured) soundEngine.playCapture();
      else soundEngine.playMove();

      // Actualiza historial y estado visual inmediato
      const newEntry = {
        san: moveResult.san,
        from: moveResult.from,
        to: moveResult.to,
        promotion: moveResult.promotion,
        color: moverColor,
        fenAfter: chess.fen(),
      };
      fullMovesRef.current = [...fullMovesRef.current, newEntry];
      const nextSanList = fullMovesRef.current.map((m) => m.san);
      const ply = fullMovesRef.current.length;

      setFen(chess.fen());
      setMoveHistory(nextSanList);
      setCurrentPly(ply);
      setLastMove({ from: moveResult.from, to: moveResult.to });
      setSelectedSquare(null);
      setLegalTargets([]);

      if (mode === 'local' && settings.autoFlipLocal) {
        setFlipped(chess.turn() === 'b');
      }

      // Broadcast online si es jugada local
      if (mode === 'online' && !isRemote) {
        onlineRoom.sendEvent('move', { from, to, promotion });
      }

      const ended = checkEndConditions(chess);

      // Evaluación táctica rápida (2-ply) para evitar falsos positivos de capturas/piezas colgadas
      const beforeAnalysis = localAnalyze(beforeFen, { depth: 2 });
      const afterAnalysis = localAnalyze(chess.fen(), { depth: 2 });
      const quickScoreWhite = afterAnalysis.scoreCp;
      const isMateNow = afterAnalysis.mate !== null;
      setEvalScore(quickScoreWhite);
      setEvalMate(afterAnalysis.mate);
      prevEvalRef.current = {
        scoreCp: quickScoreWhite,
        mate: afterAnalysis.mate,
        bestMove: afterAnalysis.bestMove,
      };

      const quickClass = classifyMove({
        color: moverColor,
        scoreBeforeWhite: beforeAnalysis.scoreCp,
        scoreAfterWhite: quickScoreWhite,
        playedUci: `${from}${to}${promotion || ''}`,
        bestUciBefore: beforeAnalysis.bestMove,
        isSacrifice: false,
        sanHistory: nextSanList,
        isCheckmate: chess.isCheckmate(),
      });

      const evalEntry = {
        ...quickClass,
        color: moverColor,
        to: moveResult.to,
        ply,
        scoreAfterWhite: quickScoreWhite,
      };
      setMoveEvals((prev) => [...prev.slice(0, ply - 1), evalEntry]);

      if (!ended) {
        const isPlayerMove = mode === 'local' || moverColor === playerColor;
        setCoachState(
          getCoachReaction({
            badgeKey: quickClass.key,
            isGameOver: false,
            isPlayerMove,
            isCheck: chess.inCheck(),
            moveNumber: ply,
          })
        );
      }

      // Refina con Stockfish en segundo plano solo cuando no es turno inmediato del bot
      const isBotTurnNext = (mode === 'bot' || mode === 'coach') && chess.turn() !== playerColor;
      const fenAfter = chess.fen();
      if (!isBotTurnNext) {
        stockfishService
          .analyze(fenAfter, { depth: 6, movetime: 260, skillLevel: 20 })
          .then((res) => {
            setEngineType(res.engine);
            if (fullMovesRef.current.length === ply) {
              setEvalScore(res.scoreCp);
              setEvalMate(res.mate);
              prevEvalRef.current = {
                scoreCp: res.scoreCp,
                mate: res.mate,
                bestMove: res.bestMove,
              };
            }
            // Solo guardamos la evaluación refinada si no se reinició la partida
            if (fullMovesRef.current[ply - 1]?.fenAfter === fenAfter) {
              const refined = classifyMove({
                color: moverColor,
                scoreBeforeWhite: beforeAnalysis.scoreCp,
                scoreAfterWhite: res.scoreCp,
                playedUci: `${from}${to}${promotion || ''}`,
                bestUciBefore: beforeAnalysis.bestMove,
                sanHistory: nextSanList,
                isCheckmate: fenAfter === chessRef.current.fen() && chessRef.current.isCheckmate(),
              });
              setMoveEvals((prev) => {
                const next = [...prev];
                if (next[ply - 1]) {
                  next[ply - 1] = {
                    ...next[ply - 1],
                    ...refined,
                    scoreAfterWhite: res.scoreCp,
                  };
                }
                return next;
              });
            }
          })
          .catch(() => {
            // Mantiene evaluación rápida
          });
      }

      return true;
    },
    [
      isGameOver,
      isReviewMode,
      clockStarted,
      timeControl.increment,
      timeControl.minutes,
      mode,
      settings.autoFlipLocal,
      playerColor,
      checkEndConditions,
    ]
  );

  // Mantiene referencia actualizada de executeMove para callbacks de Realtime
  useEffect(() => {
    executeMoveRef.current = executeMove;
  }, [executeMove]);

  // Ejecuta turno automático del Bot / Entrenador IA
  useEffect(() => {
    if (isGameOver || isReviewMode) return;
    if (mode !== 'bot' && mode !== 'coach') return;
    if (chessRef.current.turn() === playerColor) return;
    if (chessRef.current.isGameOver()) return;

    let cancelled = false;
    setIsThinking(true);

    const botCfg = mode === 'bot' ? selectedBot : selectedCoach;
    const delay = mode === 'bot' ? 220 : 280;

    const timer = setTimeout(async () => {
      try {
        const res = await stockfishService.analyze(chessRef.current.fen(), {
          depth: botCfg.depth || 5,
          movetime: botCfg.movetime || 450,
          skillLevel: botCfg.skillLevel ?? 8,
          blunderChance: botCfg.blunderChance ?? 0.08,
        });
        setEngineType(res.engine);

        if (cancelled) return;
        let uci = res.bestMove;
        if (!uci) {
          const moves = chessRef.current.moves({ verbose: true });
          if (moves.length === 0) return;
          const m = moves[0];
          uci = `${m.from}${m.to}${m.promotion || ''}`;
        }

        const from = uci.slice(0, 2);
        const to = uci.slice(2, 4);
        const promotion = uci.length > 4 ? uci[4] : 'q';
        await executeMove({ from, to, promotion });
      } finally {
        if (!cancelled) setIsThinking(false);
      }
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      setIsThinking(false);
    };
  }, [fen, mode, playerColor, selectedBot, selectedCoach, isGameOver, isReviewMode, executeMove]);

  // Ejecuta premove guardado cuando vuelve a ser nuestro turno
  useEffect(() => {
    if (!premove || isGameOver || isReviewMode) return;
    if (mode === 'local') return;
    if (chessRef.current.turn() !== playerColor) return;

    const pm = premove;
    setPremove(null);
    executeMove({ from: pm.from, to: pm.to, promotion: pm.promotion || 'q' });
  }, [fen, premove, playerColor, mode, isGameOver, isReviewMode, executeMove]);

  // Suscripción a sala online
  useEffect(() => {
    if (mode !== 'online' || !onlineRoomCode) {
      onlineRoom.leaveRoom();
      return;
    }

    onlineRoom.joinRoom(
      onlineRoomCode,
      {
        id: profile?.id || `guest-${Math.random().toString(36).slice(2, 6)}`,
        username: profile?.username || 'Player',
        elo: profile?.elo_rapid || 1200,
      },
      {
        onStatus: (status) => setOnlineStatus(status),
        onPresence: (players) => setOnlinePeersCount(Math.max(1, players.length)),
        onMove: (payload) => {
          if (payload?.from && payload?.to) {
            executeMoveRef.current?.({
              from: payload.from,
              to: payload.to,
              promotion: payload.promotion || 'q',
              isRemote: true,
            });
          }
        },
        onResign: () => {
          finishAndSaveGame({
            result: 'win',
            title: '¡Victoria!',
            reason: 'Tu rival se ha rendido',
          });
        },
        onDrawAccept: () => {
          finishAndSaveGame({
            result: 'draw',
            title: '¡Tablas!',
            reason: 'Acuerdo mutuo',
          });
        },
      }
    );

    return () => {
      onlineRoom.leaveRoom();
    };
  }, [mode, onlineRoomCode, profile?.id]);

  // Verifica si una jugada requiere modal de coronación
  const tryMoveOrPromote = useCallback(
    (from, to) => {
      if (isGameOver || isReviewMode) return;
      const chess = chessRef.current;

      // Si estamos viendo una jugada anterior, volvemos al final primero
      if (currentPly !== fullMovesRef.current.length) {
        setCurrentPly(fullMovesRef.current.length);
        return;
      }

      const isMyTurn = mode === 'local' || chess.turn() === playerColor;
      if (!isMyTurn) {
        if (settings.allowPremoves) {
          setPremove({ from, to, promotion: 'q' });
          setSelectedSquare(null);
          setLegalTargets([]);
        }
        return;
      }

      const legal = chess.moves({ square: from, verbose: true });
      const matching = legal.filter((m) => m.to === to);
      if (matching.length === 0) {
        setSelectedSquare(null);
        setLegalTargets([]);
        return;
      }

      if (matching.some((m) => m.promotion)) {
        setPendingPromotion({ from, to, color: chess.turn() });
        setSelectedSquare(null);
        setLegalTargets([]);
        return;
      }

      executeMove({ from, to });
    },
    [isGameOver, isReviewMode, currentPly, mode, playerColor, settings.allowPremoves, executeMove]
  );

  const handleSquareClick = useCallback(
    (sq) => {
      if (isGameOver || isReviewMode) return;
      const chess = chessRef.current;
      if (currentPly !== fullMovesRef.current.length) {
        setCurrentPly(fullMovesRef.current.length);
        return;
      }

      const clickedPiece = chess.get(sq);
      const isMyTurn = mode === 'local' || chess.turn() === playerColor;

      if (selectedSquare === sq) {
        setSelectedSquare(null);
        setLegalTargets([]);
        return;
      }

      if (selectedSquare) {
        const isLegalTarget = legalTargets.includes(sq);
        if (isLegalTarget || (!isMyTurn && settings.allowPremoves)) {
          tryMoveOrPromote(selectedSquare, sq);
          return;
        }
      }

      if (clickedPiece && (mode === 'local' || clickedPiece.color === playerColor)) {
        setSelectedSquare(sq);
        if (isMyTurn) {
          const moves = chess.moves({ square: sq, verbose: true });
          setLegalTargets(moves.map((m) => m.to));
        } else {
          setLegalTargets([]);
        }
      } else {
        setSelectedSquare(null);
        setLegalTargets([]);
      }
    },
    [isGameOver, isReviewMode, currentPly, mode, playerColor, selectedSquare, legalTargets, settings.allowPremoves, tryMoveOrPromote]
  );

  const handlePieceDrop = useCallback(
    (from, to) => {
      tryMoveOrPromote(from, to);
    },
    [tryMoveOrPromote]
  );

  const startNewGame = useCallback(
    ({ mode: newMode, timeControl: tc, bot, coach, playerColor: pColor = 'w', roomCode = null }) => {
      const fresh = new Chess();
      chessRef.current = fresh;
      fullMovesRef.current = [];
      lastSavedRef.current = false;
      prevEvalRef.current = { scoreCp: 0, mate: null, bestMove: null };

      setMode(newMode);
      if (tc) {
        setTimeControl(tc);
        setWhiteTime(tc.minutes * 60 * 1000);
        setBlackTime(tc.minutes * 60 * 1000);
      }
      if (bot) setSelectedBot(bot);
      if (coach) setSelectedCoach(coach);

      setPlayerColor(pColor);
      setFlipped(pColor === 'b');
      setOnlineRoomCode(newMode === 'online' ? roomCode : null);

      setFen(fresh.fen());
      setMoveHistory([]);
      setMoveEvals([]);
      setCurrentPly(0);
      setLastMove(null);
      setSelectedSquare(null);
      setLegalTargets([]);
      setPremove(null);
      setPendingPromotion(null);
      setEvalScore(0);
      setEvalMate(null);
      setClockStarted(false);
      setIsGameOver(false);
      setGameResult(null);
      setIsReviewMode(false);
      setIsThinking(false);

      setCoachState(getCoachReaction({ moveNumber: 0 }));
      soundEngine.playNotify();
    },
    []
  );

  const undoMove = useCallback(() => {
    if (isGameOver || isReviewMode || mode === 'online') return;
    if (fullMovesRef.current.length === 0) return;

    const stepsToUndo = (mode === 'bot' || mode === 'coach') && chessRef.current.turn() === playerColor && fullMovesRef.current.length >= 2 ? 2 : 1;

    for (let i = 0; i < stepsToUndo; i++) {
      chessRef.current.undo();
      fullMovesRef.current.pop();
    }

    const nextSans = fullMovesRef.current.map((m) => m.san);
    const ply = fullMovesRef.current.length;
    const prevLast = fullMovesRef.current[ply - 1] || null;

    setFen(chessRef.current.fen());
    setMoveHistory(nextSans);
    setMoveEvals((prev) => prev.slice(0, ply));
    setCurrentPly(ply);
    setLastMove(prevLast ? { from: prevLast.from, to: prevLast.to } : null);
    setSelectedSquare(null);
    setLegalTargets([]);
    setPremove(null);
    setEvalScore(evaluateBoardStatic(chessRef.current));
    setEvalMate(null);
    soundEngine.playClick();
  }, [isGameOver, isReviewMode, mode, playerColor]);

  const resignGame = useCallback(() => {
    if (isGameOver || isReviewMode) return;
    if (mode === 'online') {
      onlineRoom.sendEvent('resign', {});
    }
    finishAndSaveGame({
      result: mode === 'local' ? 'loss' : 'loss',
      title: 'Partida finalizada',
      reason: 'Abandono',
    });
  }, [isGameOver, isReviewMode, mode, finishAndSaveGame]);

  const offerDraw = useCallback(() => {
    if (isGameOver || isReviewMode) return;
    if (mode === 'online') {
      onlineRoom.sendEvent('draw_accept', {});
    }
    finishAndSaveGame({
      result: 'draw',
      title: '¡Tablas!',
      reason: 'Acuerdo mutuo',
    });
  }, [isGameOver, isReviewMode, mode, finishAndSaveGame]);

  const openReviewGame = useCallback((savedGame) => {
    const temp = new Chess();
    try {
      if (savedGame.pgn) temp.loadPgn(savedGame.pgn);
    } catch {
      // fallback vacío
    }

    const verboseMoves = temp.history({ verbose: true });
    fullMovesRef.current = verboseMoves.map((m) => ({
      san: m.san,
      from: m.from,
      to: m.to,
      promotion: m.promotion,
      color: m.color,
      fenAfter: m.after,
    }));

    chessRef.current = temp;
    setFen(temp.fen());
    setMoveHistory(verboseMoves.map((m) => m.san));
    setMoveEvals(Array.isArray(savedGame.move_evals) ? savedGame.move_evals : []);
    setCurrentPly(0);
    setLastMove(null);
    setPlayerColor(savedGame.player_color || 'w');
    setFlipped((savedGame.player_color || 'w') === 'b');
    setIsReviewMode(true);
    setIsGameOver(true);
    setClockStarted(false);
    setGameResult({
      result: savedGame.result,
      title: `Revisión vs ${savedGame.opponent_name || 'Cheess'}`,
      reason: savedGame.termination || '',
    });
    setCoachState({
      mood: 'thinking',
      message: 'Usa las flechas para recorrer cada jugada y estudiar los badges de evaluación.',
    });
  }, []);

  const jumpToPly = useCallback((ply) => {
    const clamped = Math.max(0, Math.min(fullMovesRef.current.length, ply));
    setCurrentPly(clamped);
    const mv = fullMovesRef.current[clamped - 1] || null;
    setLastMove(mv ? { from: mv.from, to: mv.to } : null);
    setSelectedSquare(null);
    setLegalTargets([]);

    const evalAtPly = moveEvals[clamped - 1];
    if (evalAtPly && evalAtPly.scoreAfterWhite !== undefined) {
      setEvalScore(evalAtPly.scoreAfterWhite);
      setEvalMate(null);
    }
  }, [moveEvals]);

  const currentLastMoveBadge = useMemo(() => {
    if (currentPly <= 0) return null;
    const ev = moveEvals[currentPly - 1];
    if (!ev) return null;
    return { key: ev.key, to: ev.to };
  }, [currentPly, moveEvals]);

  return {
    chess: displayChess,
    realChess: chessRef.current,
    fen,
    mode,
    timeControl,
    selectedBot,
    selectedCoach,
    playerColor,
    flipped,
    setFlipped,
    selectedSquare,
    legalTargets,
    premove,
    pendingPromotion,
    setPendingPromotion,
    moveHistory,
    moveEvals,
    currentPly,
    lastMove,
    lastMoveBadge: currentLastMoveBadge,
    evalScore,
    evalMate,
    engineType,
    isThinking,
    whiteTime,
    blackTime,
    isGameOver,
    gameResult,
    isReviewMode,
    coachState,
    material,
    checkSquare,
    accuracyWhite,
    accuracyBlack,
    onlineRoomCode,
    onlineStatus,
    onlinePeersCount,
    handleSquareClick,
    handlePieceDrop,
    executeMove,
    startNewGame,
    undoMove,
    resignGame,
    offerDraw,
    openReviewGame,
    jumpToPly,
    exitReview: () => {
      setIsReviewMode(false);
      startNewGame({ mode: 'bot', timeControl: CONFIG.timeControls[3], bot: CONFIG.bots[2], playerColor: 'w' });
    },
    getPgn: () => chessRef.current.pgn(),
  };
}
