import React from 'react';
import { Eye, Trash2, Trophy, Handshake, XCircle, PauseCircle, Archive } from 'lucide-react';

export function ArchiveView({ games = [], isGuest, onReviewGame, onDeleteGame, onNewGame }) {
  const resultMeta = {
    win: { label: 'Victoria', icon: Trophy, color: 'text-[#81b64c] bg-[#81b64c]/15' },
    loss: { label: 'Derrota', icon: XCircle, color: 'text-[#f25c58] bg-[#f25c58]/15' },
    draw: { label: 'Tablas', icon: Handshake, color: 'text-[#f5b942] bg-[#f5b942]/15' },
    paused: { label: 'Pausada', icon: PauseCircle, color: 'text-[#9e9a93] bg-white/10' },
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#f2eee7] flex items-center gap-2.5">
            <Archive className="w-6 h-6 text-[#f5b942]" />
            Archivo de Partidas
          </h1>
          <p className="text-xs text-[#9e9a93] mt-1">
            {isGuest
              ? 'Guardado localmente en este navegador (LocalStorage). Inicia sesión para sincronizar con Supabase.'
              : 'Sincronizado automáticamente con tu cuenta de Supabase.'}
          </p>
        </div>
        <button
          onClick={onNewGame}
          className="px-4 py-2 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-extrabold cursor-pointer"
        >
          + Nueva Partida
        </button>
      </div>

      {games.length === 0 ? (
        <div className="rounded-2xl bg-[#302e2b] border border-white/8 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#3c3935] text-[#f5b942] flex items-center justify-center mx-auto">
            <Archive className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#f2eee7]">Aún no tienes partidas guardadas</h3>
          <p className="text-xs text-[#9e9a93] max-w-sm mx-auto">
            Termina o pausa una partida para que aparezca aquí y puedas recorrerla jugada por jugada en el Modo Revisión.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {games.map((g) => {
            const meta = resultMeta[g.result] || resultMeta.paused;
            const Icon = meta.icon;
            const dateStr = g.created_at
              ? new Date(g.created_at).toLocaleDateString('es-ES', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';

            return (
              <div
                key={g.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#302e2b] border border-white/8 hover:border-[#f5b942]/35 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#f2eee7] truncate">
                        vs {g.opponent_name || 'Cheess'}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#f5b942] text-[#262421]">
                        {g.opponent_elo || 1200}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/8 text-[#c7c2b9]">
                        {g.time_control || '10+0'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#9e9a93] mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">{meta.label}</span>
                      <span>•</span>
                      <span>{g.moves_count || 0} jugadas</span>
                      {g.accuracy_white !== null && g.accuracy_white !== undefined && (
                        <>
                          <span>•</span>
                          <span>
                            Precisión: <strong className="text-[#eae6e0]">{g.accuracy_white}%</strong> /{' '}
                            <strong className="text-[#f5b942]">{g.accuracy_black ?? '—'}%</strong>
                          </span>
                        </>
                      )}
                      {dateStr && (
                        <>
                          <span>•</span>
                          <span>{dateStr}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <button
                    onClick={() => onReviewGame(g)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-extrabold cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    Revisar
                  </button>
                  <button
                    onClick={() => onDeleteGame(g.id)}
                    className="p-2 rounded-xl bg-[#3c3935] hover:bg-[#b33935] text-[#c7c2b9] hover:text-white transition-colors cursor-pointer"
                    title="Eliminar partida"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
