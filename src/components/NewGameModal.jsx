import React, { useState } from 'react';
import { X, Bot, GraduationCap, Users, Smartphone, Clock, Play } from 'lucide-react';
import { CONFIG } from '../config/config';
import { BotAvatar } from './CheessLogo';
import { CoachAvatar } from './CoachAvatar';
import { generateRoomCode } from '../lib/realtime';

export function NewGameModal({ onClose, onStartGame, initialMode = 'bot' }) {
  const [mode, setMode] = useState(initialMode);
  const [selectedBotId, setSelectedBotId] = useState('cheess-1200');
  const [selectedCoachId, setSelectedCoachId] = useState('profe-cheess');
  const [timeControlId, setTimeControlId] = useState('rapid-10');
  const [side, setSide] = useState('w');
  const [roomCode, setRoomCode] = useState(generateRoomCode());
  const [joinCode, setJoinCode] = useState('');

  const modes = [
    { id: 'bot', label: 'Contra IA', desc: 'Bots por ELO', icon: Bot },
    { id: 'coach', label: 'Entrenador', desc: '4 avatares SVG', icon: GraduationCap },
    { id: 'online', label: 'Online', desc: 'Con amigos', icon: Users },
    { id: 'local', label: 'En persona', desc: 'Mismo equipo', icon: Smartphone },
  ];

  const handleStart = (overrideRoomCode = null) => {
    const tc = CONFIG.timeControls.find((t) => t.id === timeControlId) || CONFIG.timeControls[3];
    const bot = CONFIG.bots.find((b) => b.id === selectedBotId) || CONFIG.bots[2];
    const coach = CONFIG.coaches.find((c) => c.id === selectedCoachId) || CONFIG.coaches[0];
    const playerColor = side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side;

    onStartGame({
      mode,
      timeControl: tc,
      bot,
      coach,
      playerColor,
      roomCode: overrideRoomCode || (mode === 'online' ? roomCode : null),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4">
      <div className="w-full max-w-xl bg-[#302e2b] border border-white/12 rounded-2xl shadow-2xl overflow-hidden animate-pop-in max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 bg-[#282623]">
          <h2 className="text-lg font-extrabold text-[#f2eee7] tracking-tight">
            Nueva Partida
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9e9a93] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Modos de juego */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
              Modo de juego
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {modes.map(({ id, label, desc, icon: Icon }) => {
                const active = mode === id;
                return (
                  <button
                    key={id}
                    onClick={() => setMode(id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#f5b942]/15 border-[#f5b942] text-[#f5b942]'
                        : 'bg-[#3a3733] border-white/8 text-[#cfc9c0] hover:border-white/25'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-bold">{label}</span>
                    <span className="text-[10px] opacity-75">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector específico según modo */}
          {mode === 'bot' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
                Elige tu rival (Bot Stockfish)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CONFIG.bots.map((bot) => {
                  const active = selectedBotId === bot.id;
                  return (
                    <button
                      key={bot.id}
                      onClick={() => setSelectedBotId(bot.id)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#3f3b35] border-[#f5b942] shadow-sm'
                          : 'bg-[#383531] border-white/8 hover:border-white/20'
                      }`}
                    >
                      <BotAvatar style={bot.avatarStyle} size={40} className="rounded-lg shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#f2eee7] truncate">{bot.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#f5b942] text-[#262421]">
                            {bot.elo}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#a6a097] truncate">{bot.title}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'coach' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
                Elige tu entrenador de IA
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CONFIG.coaches.map((coach) => {
                  const active = selectedCoachId === coach.id;
                  return (
                    <button
                      key={coach.id}
                      onClick={() => setSelectedCoachId(coach.id)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#3f3b35] border-[#f5b942]'
                          : 'bg-[#383531] border-white/8 hover:border-white/20'
                      }`}
                    >
                      <CoachAvatar type={coach.avatarType} mood="happy" size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-[#f2eee7] truncate">{coach.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-[#d5d1ca]">
                            {coach.role}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#a6a097] line-clamp-2">{coach.personality}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'online' && (
            <div className="space-y-3 bg-[#282623] p-4 rounded-xl border border-white/8">
              <div>
                <label className="block text-xs font-bold text-[#f5b942] mb-1">
                  Crear nueva sala
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-[#383531] border border-white/10 font-mono text-sm font-bold tracking-widest text-center text-[#f2eee7]">
                    {roomCode}
                  </div>
                  <button
                    onClick={() => setRoomCode(generateRoomCode())}
                    className="px-3 py-2 rounded-lg bg-[#3e3b36] hover:bg-[#4c4842] text-xs font-semibold text-[#eae6e0] cursor-pointer"
                  >
                    Otro
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#8d8881]">
                <div className="h-px flex-1 bg-white/10" />
                <span>o únete a un amigo</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="Código de 6 letras"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#383531] border border-white/10 font-mono text-sm uppercase text-[#f2eee7] placeholder:text-[#7c7770] focus:outline-none focus:border-[#f5b942]"
                />
                <button
                  disabled={joinCode.length < 4}
                  onClick={() => handleStart(joinCode)}
                  className="px-4 py-2 rounded-lg bg-[#5c9ce6] hover:bg-[#6fb0f5] disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
                >
                  Unirse
                </button>
              </div>
            </div>
          )}

          {/* Control de tiempo */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
              <Clock className="w-3.5 h-3.5" />
              Control de tiempo
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {CONFIG.timeControls.map((tc) => {
                const active = timeControlId === tc.id;
                return (
                  <button
                    key={tc.id}
                    onClick={() => setTimeControlId(tc.id)}
                    className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-[#f5b942] border-[#f5b942] text-[#262421] font-extrabold'
                        : 'bg-[#383531] border-white/8 text-[#ded9d1] hover:border-white/25'
                    }`}
                  >
                    <div className="text-sm font-bold leading-tight">{tc.label}</div>
                    <div className="text-[9px] opacity-80">{tc.badge}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color de piezas */}
          {mode !== 'local' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#9e9a93] mb-2">
                Jugar con
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'w', label: 'Blancas', swatch: 'bg-[#f7f1dc] border-[#231f1b]' },
                  { id: 'random', label: 'Aleatorio', swatch: 'bg-gradient-to-r from-[#f7f1dc] to-[#3f4044] border-[#f5b942]' },
                  { id: 'b', label: 'Negras', swatch: 'bg-[#3f4044] border-[#f5b942]' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSide(opt.id)}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      side === opt.id
                        ? 'bg-[#3f3b35] border-[#f5b942] text-[#f5b942]'
                        : 'bg-[#383531] border-white/8 text-[#ded9d1] hover:border-white/25'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full border ${opt.swatch}`} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/8 bg-[#282623] flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#3c3935] hover:bg-[#4a4640] text-xs font-bold text-[#ded9d1] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={() => handleStart()}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-sm font-extrabold shadow-lg transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            ¡Jugar ahora!
          </button>
        </div>
      </div>
    </div>
  );
}
