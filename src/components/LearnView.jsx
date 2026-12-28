import React from 'react';
import { BookOpen, GraduationCap, Play, Sparkles } from 'lucide-react';
import { CONFIG } from '../config/config';
import { CoachAvatar } from './CoachAvatar';

const PRINCIPLES = [
  {
    title: '1. Controla el centro',
    text: 'Coloca peones en e4/d4 (o e5/d5) en las primeras jugadas para dar espacio y movilidad a tus piezas.',
  },
  {
    title: '2. Desarrolla piezas menores',
    text: 'Saca tus caballos y alfiles antes de mover la dama. Cada pieza debe cumplir una función activa.',
  },
  {
    title: '3. Enroca temprano',
    text: 'Protege a tu rey y conecta tus torres. Un rey en el centro suele ser blanco fácil de ataques.',
  },
  {
    title: '4. Revisa jaques y capturas',
    text: 'Antes de cada movimiento, pregúntate: "¿Qué amenaza mi rival?" y busca piezas indefensas.',
  },
];

export function LearnView({ onStartCoach }) {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#f2eee7] flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-[#f5b942]" />
          Aprender con Entrenadores IA
        </h1>
        <p className="text-xs text-[#9e9a93] mt-1">
          Practica con 4 avatares reactivos que comentan tus jugadas en español y te enseñan a pensar como un maestro.
        </p>
      </div>

      {/* Entrenadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CONFIG.coaches.map((coach) => (
          <div
            key={coach.id}
            className="rounded-2xl bg-[#302e2b] border border-white/8 hover:border-[#f5b942]/40 p-4 flex items-center gap-4 transition-all"
          >
            <CoachAvatar type={coach.avatarType} mood="happy" size={64} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-[#f2eee7]">{coach.name}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-[#d5d1ca]">
                  {coach.role}
                </span>
              </div>
              <p className="text-xs text-[#a8a299] mt-1 leading-relaxed">{coach.personality}</p>
              <button
                onClick={() => onStartCoach(coach)}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-extrabold cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Practicar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Principios fundamentales */}
      <div className="rounded-2xl bg-[#302e2b] border border-white/8 p-5 space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#f5b942] flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          4 Reglas de Oro para Mejorar
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="p-3.5 rounded-xl bg-[#262421] border border-white/6">
              <div className="text-xs font-bold text-[#f2eee7] mb-1">{p.title}</div>
              <p className="text-xs text-[#a6a097] leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Leyenda de clasificación de jugadas */}
      <div className="rounded-2xl bg-[#302e2b] border border-white/8 p-5 space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#f2eee7]">
          Clasificación de Jugadas
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Object.values(CONFIG.moveBadges).map((b) => (
            <div
              key={b.key}
              className="flex items-center gap-2.5 p-2.5 rounded-xl border border-white/6"
              style={{ backgroundColor: b.bg }}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-white shrink-0"
                style={{ backgroundColor: b.color }}
              >
                {b.symbol}
              </span>
              <span className="text-xs font-bold" style={{ color: b.text }}>
                {b.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
