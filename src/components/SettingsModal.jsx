import React from 'react';
import { X, Volume2, VolumeX } from 'lucide-react';
import { CONFIG } from '../config/config';
import { ChessPiece } from './ChessPieces';

export function SettingsModal({ settings, onChange, onClose }) {
  const toggle = (key) => onChange({ ...settings, [key]: !settings[key] });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-[#302e2b] border border-white/12 rounded-2xl shadow-2xl overflow-hidden animate-pop-in max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 bg-[#282623]">
          <h2 className="text-base font-extrabold text-[#f2eee7]">Ajustes</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#9e9a93] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Tema del tablero */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
              Tema del tablero
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CONFIG.boardThemes.map((t) => {
                const active = settings.boardTheme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onChange({ ...settings, boardTheme: t.id })}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active ? 'bg-[#3f3b35] border-[#f5b942]' : 'bg-[#383531] border-white/8 hover:border-white/25'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 border border-black/30">
                      <span style={{ backgroundColor: t.light }} />
                      <span style={{ backgroundColor: t.dark }} />
                      <span style={{ backgroundColor: t.dark }} />
                      <span style={{ backgroundColor: t.light }} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#f2eee7] truncate">{t.name}</div>
                      <div className="text-[10px] text-[#a09b93] truncate">{t.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Estilo de piezas */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
              Estilo de piezas
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CONFIG.pieceThemes.map((pt) => {
                const active = settings.pieceTheme === pt.id;
                return (
                  <button
                    key={pt.id}
                    onClick={() => onChange({ ...settings, pieceTheme: pt.id })}
                    className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      active ? 'bg-[#3f3b35] border-[#f5b942]' : 'bg-[#383531] border-white/8 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8">
                        <ChessPiece type="n" color="w" theme={pt.id} />
                      </div>
                      <div className="w-8 h-8 -ml-2">
                        <ChessPiece type="k" color="b" theme={pt.id} />
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#f2eee7]">{pt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opciones booleanas */}
          <div className="space-y-2">
            {[
              { key: 'soundEnabled', label: 'Sonidos de partida (Web Audio API)', icon: settings.soundEnabled ? Volume2 : VolumeX },
              { key: 'showEvalBar', label: 'Barra de evaluación vertical' },
              { key: 'showMoveBadges', label: 'Iconos de clasificación de jugadas (!!, !, ?)' },
              { key: 'showCoordinates', label: 'Coordenadas en el marco (a-h, 1-8)' },
              { key: 'showLegalMoves', label: 'Mostrar casillas legales al seleccionar' },
              { key: 'allowPremoves', label: 'Permitir premoves' },
              { key: 'autoFlipLocal', label: 'Rotar tablero automáticamente (En persona)' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => toggle(item.key)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#383531] hover:bg-[#413d38] border border-white/6 transition-colors cursor-pointer"
              >
                <span className="text-xs font-semibold text-[#eae6e0]">{item.label}</span>
                <span
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                    settings[item.key] ? 'bg-[#f5b942] justify-end' : 'bg-[#56524c] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow" />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-white/8 bg-[#282623] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-extrabold cursor-pointer"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
