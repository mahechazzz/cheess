import React from 'react';
import { Bot, Play, Sparkles } from 'lucide-react';
import { CONFIG } from '../config/config';
import { BotAvatar } from './CheessLogo';

export function BotsView({ onPlayBot }) {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#f2eee7] flex items-center gap-2.5">
          <Bot className="w-6 h-6 text-[#f5b942]" />
          Desafía a los Bots de Cheess
        </h1>
        <p className="text-xs text-[#9e9a93] mt-1">
          Impulsados por Stockfish.js con niveles calibrados desde aprendiz (400) hasta Gran Maestro (2050).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CONFIG.bots.map((bot) => (
          <div
            key={bot.id}
            className={`relative rounded-2xl bg-[#302e2b] border p-5 flex flex-col gap-3 transition-all hover:-translate-y-0.5 hover:shadow-xl ${
              bot.isMascot
                ? 'border-[#f5b942]/55 shadow-[0_0_24px_rgba(245,185,66,0.12)]'
                : 'border-white/8 hover:border-white/25'
            }`}
          >
            {bot.isMascot && (
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f5b942]/18 text-[#f5b942] text-[10px] font-bold">
                <Sparkles className="w-3 h-3" /> Mascota
              </span>
            )}
            <div className="flex items-center gap-3">
              <BotAvatar style={bot.avatarStyle} size={56} className="rounded-xl shadow-md" />
              <div>
                <h3 className="text-base font-extrabold text-[#f2eee7]">{bot.name}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-[#f5b942] text-[#262421]">
                    {bot.elo}
                  </span>
                  <span className="text-[11px] text-[#a8a299]">{bot.title}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#bbb5ac] leading-relaxed flex-1">
              {bot.description}
            </p>
            <button
              onClick={() => onPlayBot(bot)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Jugar contra {bot.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
