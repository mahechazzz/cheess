import React from 'react';
import { ChessPiece } from './ChessPieces';

export function PromotionModal({ color = 'w', pieceTheme = 'cheess', onSelect, onCancel }) {
  const options = ['q', 'r', 'b', 'n'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="bg-[#302e2b] border border-white/15 rounded-2xl p-5 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-center text-sm font-bold uppercase tracking-wider text-[#f5b942] mb-4">
          Coronar peón
        </h3>
        <div className="flex items-center gap-3">
          {options.map((t) => (
            <button
              key={t}
              onClick={() => onSelect(t)}
              className="w-16 h-16 p-2 rounded-xl bg-[#3c3935] hover:bg-[#f5b942]/20 border border-white/10 hover:border-[#f5b942] transition-all cursor-pointer flex items-center justify-center hover:scale-105"
              title={t === 'q' ? 'Dama' : t === 'r' ? 'Torre' : t === 'b' ? 'Alfil' : 'Caballo'}
            >
              <ChessPiece type={t} color={color} theme={pieceTheme} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
