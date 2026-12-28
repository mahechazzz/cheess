import React, { useState, useEffect, useCallback } from 'react';
import { Settings as SettingsIcon, LogIn, PlusCircle } from 'lucide-react';
import { CONFIG } from './config/config';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  loadSettings,
  saveSettings,
  loadProfile,
  createGuestProfile,
  listSavedGames,
  deleteGameRecord,
} from './lib/storage';
import { useChessGame } from './hooks/useChessGame';
import { Sidebar } from './components/Sidebar';
import { EvalBar } from './components/EvalBar';
import { PlayerBar } from './components/PlayerBar';
import { CheeseBoard } from './components/CheeseBoard';
import { RightPanel } from './components/RightPanel';
import { NewGameModal } from './components/NewGameModal';
import { AuthModal } from './components/AuthModal';
import { DonateModal } from './components/DonateModal';
import { SettingsModal } from './components/SettingsModal';
import { PromotionModal } from './components/PromotionModal';
import { ArchiveView } from './components/ArchiveView';
import { BotsView } from './components/BotsView';
import { LearnView } from './components/LearnView';
import { OnlineView } from './components/OnlineView';
import { CheessLogo } from './components/CheessLogo';

export default function App() {
  const [activeView, setActiveView] = useState('play');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settings, setSettings] = useState(() => loadSettings());
  const [profile, setProfile] = useState(() => createGuestProfile());
  const [savedGames, setSavedGames] = useState([]);

  const [showNewGame, setShowNewGame] = useState(false);
  const [newGameInitialMode, setNewGameInitialMode] = useState('bot');
  const [showAuth, setShowAuth] = useState(false);
  const [showDonate, setShowDonate] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  // Persistencia de ajustes
  const handleSettingsChange = (next) => {
    setSettings(next);
    saveSettings(next);
  };

  // Carga inicial de sesión Supabase (si está configurado) y partidas guardadas
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        const user = data?.session?.user || null;
        const prof = await loadProfile(user);
        if (!mounted) return;
        setProfile(prof);
        const games = await listSavedGames(prof.id);
        if (mounted) setSavedGames(games);
      } else {
        const prof = await loadProfile(null);
        const games = await listSavedGames('guest');
        if (!mounted) return;
        setProfile(prof);
        setSavedGames(games);
      }
    };
    bootstrap();

    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        const prof = await loadProfile(session?.user || null);
        setProfile(prof);
        const games = await listSavedGames(prof.id);
        setSavedGames(games);
      });
      return () => {
        mounted = false;
        sub?.subscription?.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const game = useChessGame({
    settings,
    profile,
    onGameSaved: (saved) => {
      setSavedGames((prev) => [saved, ...prev.filter((g) => g.id !== saved.id)]);
      showToast('Partida guardada automáticamente');
    },
  });

  // Detecta enlace compartido ?room=CODIGO
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room');
    if (room && room.length >= 4) {
      game.startNewGame({
        mode: 'online',
        roomCode: room.toUpperCase(),
        playerColor: 'b',
        timeControl: CONFIG.timeControls[3],
      });
      setActiveView('play');
      showToast(`Te uniste a la sala ${room.toUpperCase()}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeBoardTheme =
    CONFIG.boardThemes.find((t) => t.id === settings.boardTheme) || CONFIG.boardThemes[0];

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    const guest = createGuestProfile();
    setProfile(guest);
    setSavedGames(await listSavedGames('guest'));
    showToast('Sesión cerrada');
  };

  const handleDeleteGame = async (id) => {
    await deleteGameRecord(id, profile?.id);
    setSavedGames((prev) => prev.filter((g) => g.id !== id));
    showToast('Partida eliminada');
  };

  const handleCopyPgn = async () => {
    const pgn = game.getPgn();
    if (!pgn) {
      showToast('No hay jugadas para copiar');
      return;
    }
    try {
      await navigator.clipboard.writeText(pgn);
    } catch {
      // noop
    }
    showToast('PGN copiado al portapapeles');
  };

  const handleCopyRoomLink = async () => {
    if (!game.onlineRoomCode) return;
    const url = `${window.location.origin}/?room=${game.onlineRoomCode}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // noop
    }
    showToast('Enlace de sala copiado');
  };

  // Datos visuales de barras superior e inferior según orientación del tablero
  const topColor = game.flipped ? 'w' : 'b';
  const bottomColor = game.flipped ? 'b' : 'w';

  const getPlayerProps = (color) => {
    const isPlayerSide = game.mode === 'local' ? true : color === game.playerColor;
    const timeMs = color === 'w' ? game.whiteTime : game.blackTime;
    const isActive = !game.isGameOver && !game.isReviewMode && game.chess.turn() === color;
    const isLowTime = game.timeControl.minutes > 0 && timeMs < 30000;
    const capturedPieces =
      color === 'w' ? game.material.capturedByWhite : game.material.capturedByBlack;
    const materialDiff =
      color === 'w' ? game.material.diffWhite : game.material.diffBlack;
    const capturedColor = color === 'w' ? 'b' : 'w';

    if (isPlayerSide && game.mode !== 'local') {
      const elo =
        game.timeControl.category === 'bullet'
          ? profile.elo_bullet
          : game.timeControl.category === 'blitz'
          ? profile.elo_blitz
          : profile.elo_rapid;
      return {
        name: profile.username || 'Player',
        elo: elo || 1200,
        isBot: false,
        avatarUrl: profile.avatar?.startsWith('http') ? profile.avatar : null,
        isGoldenBadge: false,
        timeMs,
        isActive,
        isLowTime,
        capturedPieces,
        materialDiff,
        capturedColor,
        unlimited: game.timeControl.minutes === 0,
      };
    }

    if (game.mode === 'local') {
      return {
        name: color === 'w' ? 'Blancas' : 'Negras',
        elo: 1200,
        isBot: color === 'b',
        avatarStyle: 'cheess',
        isGoldenBadge: color === 'b',
        timeMs,
        isActive,
        isLowTime,
        capturedPieces,
        materialDiff,
        capturedColor,
        unlimited: game.timeControl.minutes === 0,
      };
    }

    if (game.mode === 'online') {
      return {
        name: 'Amigo Online',
        elo: 1200,
        isBot: false,
        isGoldenBadge: true,
        statusTag: game.onlinePeersCount > 1 ? 'Online' : 'Esperando...',
        timeMs,
        isActive,
        isLowTime,
        capturedPieces,
        materialDiff,
        capturedColor,
        unlimited: game.timeControl.minutes === 0,
      };
    }

    if (game.mode === 'coach') {
      return {
        name: game.selectedCoach.name,
        elo: game.selectedCoach.elo,
        isBot: true,
        avatarStyle: 'cheess',
        isGoldenBadge: true,
        statusTag: 'Coach',
        timeMs,
        isActive,
        isLowTime,
        capturedPieces,
        materialDiff,
        capturedColor,
        unlimited: game.timeControl.minutes === 0,
      };
    }

    // Bot
    return {
      name: game.selectedBot.name,
      elo: game.selectedBot.elo,
      isBot: true,
      avatarStyle: game.selectedBot.avatarStyle,
      isGoldenBadge: true,
      timeMs,
      isActive,
      isLowTime,
      capturedPieces,
      materialDiff,
      capturedColor,
      unlimited: game.timeControl.minutes === 0,
    };
  };

  const topProps = getPlayerProps(topColor);
  const bottomProps = getPlayerProps(bottomColor);

  return (
    <div className="min-h-screen w-full flex bg-[#262421] text-[#eae6e0] overflow-x-hidden">
      {/* Barra lateral izquierda colapsable + nav inferior móvil */}
      <Sidebar
        activeView={activeView}
        onNavigate={(v) => setActiveView(v)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onOpenDonate={() => setShowDonate(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenAuth={() => setShowAuth(true)}
        onSignOut={handleSignOut}
        profile={profile}
      />

      {/* Contenido principal */}
      <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        {/* Header compacto exclusivo para móvil */}
        <header className="md:hidden flex items-center justify-between px-3 py-2.5 bg-[#211f1c] border-b border-white/8">
          <div className="flex items-center gap-2">
            <CheessLogo size={30} className="rounded-lg" />
            <span className="font-extrabold text-base text-[#f5b942] tracking-tight">Cheess</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => { setNewGameInitialMode('bot'); setShowNewGame(true); }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f5b942] text-[#262421] text-xs font-extrabold"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nueva
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-1.5 rounded-lg bg-[#34312d] text-[#d5d1ca]"
              aria-label="Ajustes"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowAuth(true)}
              className="p-1.5 rounded-lg bg-[#34312d] text-[#f5b942]"
              aria-label="Cuenta"
            >
              <LogIn className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Vista activa */}
        {activeView === 'play' && (
          <div className="flex-1 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 xl:gap-7 px-3 sm:px-6 py-3 sm:py-5 max-w-[1280px] w-full mx-auto">
            {/* Columna del tablero central */}
            <div className="flex items-stretch justify-center gap-2 sm:gap-3 w-full max-w-[590px]">
              {/* Barra de evaluación vertical */}
              {settings.showEvalBar && (
                <div className="hidden sm:flex py-[54px]">
                  <EvalBar
                    scoreCp={game.evalScore}
                    mate={game.evalMate}
                    flipped={game.flipped}
                  />
                </div>
              )}

              {/* Stack: Barra superior + Tablero + Barra inferior */}
              <div className="flex-1 flex flex-col min-w-0">
                <PlayerBar {...topProps} pieceTheme={settings.pieceTheme} />

                <CheeseBoard
                  chess={game.chess}
                  fen={game.fen}
                  flipped={game.flipped}
                  boardTheme={activeBoardTheme}
                  pieceTheme={settings.pieceTheme}
                  lastMove={game.lastMove}
                  selectedSquare={game.selectedSquare}
                  legalTargets={game.legalTargets}
                  premove={game.premove}
                  checkSquare={game.checkSquare}
                  lastMoveBadge={game.lastMoveBadge}
                  showCoordinates={settings.showCoordinates}
                  showLegalMoves={settings.showLegalMoves}
                  showMoveBadges={settings.showMoveBadges}
                  disabled={game.isGameOver || game.isReviewMode}
                  onSquareClick={game.handleSquareClick}
                  onPieceDrop={game.handlePieceDrop}
                />

                <PlayerBar {...bottomProps} pieceTheme={settings.pieceTheme} />
              </div>
            </div>

            {/* Panel derecho */}
            <RightPanel
              mode={game.mode}
              selectedCoach={game.selectedCoach}
              coachState={game.coachState}
              moveHistory={game.moveHistory}
              moveEvals={game.moveEvals}
              currentPly={game.currentPly}
              isReviewMode={game.isReviewMode}
              isGameOver={game.isGameOver}
              gameResult={game.gameResult}
              accuracyWhite={game.accuracyWhite}
              accuracyBlack={game.accuracyBlack}
              engineType={game.engineType}
              isThinking={game.isThinking}
              onlineRoomCode={game.onlineRoomCode}
              onlineStatus={game.onlineStatus}
              onlinePeersCount={game.onlinePeersCount}
              onNewGame={() => {
                setNewGameInitialMode(game.mode);
                setShowNewGame(true);
              }}
              onFlipBoard={() => game.setFlipped((f) => !f)}
              onUndo={game.undoMove}
              onResign={game.resignGame}
              onOfferDraw={game.offerDraw}
              onJumpToPly={game.jumpToPly}
              onExitReview={game.exitReview}
              onCopyPgn={handleCopyPgn}
              onCopyRoomLink={handleCopyRoomLink}
              onOpenSettings={() => setShowSettings(true)}
            />
          </div>
        )}

        {activeView === 'bots' && (
          <BotsView
            onPlayBot={(bot) => {
              game.startNewGame({
                mode: 'bot',
                bot,
                timeControl: CONFIG.timeControls[3],
                playerColor: 'w',
              });
              setActiveView('play');
            }}
          />
        )}

        {activeView === 'learn' && (
          <LearnView
            onStartCoach={(coach) => {
              game.startNewGame({
                mode: 'coach',
                coach,
                timeControl: CONFIG.timeControls[3],
                playerColor: 'w',
              });
              setActiveView('play');
            }}
          />
        )}

        {activeView === 'online' && (
          <OnlineView
            onStartOnlineRoom={(code, side) => {
              game.startNewGame({
                mode: 'online',
                roomCode: code,
                playerColor: side,
                timeControl: CONFIG.timeControls[3],
              });
              setActiveView('play');
              showToast(`Sala ${code} lista`);
            }}
          />
        )}

        {activeView === 'archive' && (
          <ArchiveView
            games={savedGames}
            isGuest={profile.isGuest}
            onReviewGame={(saved) => {
              game.openReviewGame(saved);
              setActiveView('play');
            }}
            onDeleteGame={handleDeleteGame}
            onNewGame={() => {
              setNewGameInitialMode('bot');
              setShowNewGame(true);
            }}
          />
        )}
      </main>

      {/* Modales */}
      {showNewGame && (
        <NewGameModal
          initialMode={newGameInitialMode}
          onClose={() => setShowNewGame(false)}
          onStartGame={(opts) => {
            game.startNewGame(opts);
            setActiveView('play');
          }}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onGuestContinue={() => {
            showToast('Jugando como invitado (LocalStorage)');
          }}
          onAuthSuccess={async (user) => {
            const prof = await loadProfile(user);
            setProfile(prof);
            const games = await listSavedGames(prof.id);
            setSavedGames(games);
            showToast(`¡Hola de nuevo, ${prof.username}!`);
          }}
        />
      )}

      {showDonate && <DonateModal onClose={() => setShowDonate(false)} />}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {game.pendingPromotion && (
        <PromotionModal
          color={game.pendingPromotion.color}
          pieceTheme={settings.pieceTheme}
          onSelect={(promo) => {
            const { from, to } = game.pendingPromotion;
            game.setPendingPromotion(null);
            game.executeMove({ from, to, promotion: promo });
          }}
          onCancel={() => game.setPendingPromotion(null)}
        />
      )}

      {/* Toast minimalista */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] px-4 py-2.5 rounded-xl bg-[#f5b942] text-[#262421] text-xs font-extrabold shadow-2xl animate-pop-in">
          {toast}
        </div>
      )}
    </div>
  );
}
