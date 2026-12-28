import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, Heart, QrCode } from 'lucide-react';
import { CONFIG } from '../config/config';
import { CheessLogo } from './CheessLogo';

export function DonateModal({ onClose }) {
  const [tab, setTab] = useState('colombia');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const clean = CONFIG.donations.nequiNumber.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      const input = document.createElement('input');
      input.value = clean;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#302e2b] border border-white/12 rounded-2xl shadow-2xl overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 bg-[#282623]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#f5b942]/18 border border-[#f5b942]/35 flex items-center justify-center text-[#f5b942]">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#f2eee7]">Apoya Cheess</h2>
              <p className="text-[11px] text-[#9e9a93]">Ayúdanos a mantenerlo 100% gratis</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#9e9a93] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Pestañas */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#262421]">
            <button
              onClick={() => setTab('colombia')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'colombia' ? 'bg-[#3c3935] text-[#f5b942]' : 'text-[#9e9a93] hover:text-white'
              }`}
            >
              Colombia (Nequi / QR)
            </button>
            <button
              onClick={() => setTab('international')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'international' ? 'bg-[#3c3935] text-[#f5b942]' : 'text-[#9e9a93] hover:text-white'
              }`}
            >
              Internacional (Ko-fi)
            </button>
          </div>

          {tab === 'colombia' ? (
            <div className="space-y-4">
              {/* Espacio QR configurable */}
              <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#262421] border border-white/8">
                {CONFIG.donations.nequiQrUrl ? (
                  <img
                    src={CONFIG.donations.nequiQrUrl}
                    alt="Código QR Nequi"
                    className="w-44 h-44 rounded-xl object-contain bg-white p-2"
                  />
                ) : (
                  <div className="w-40 h-40 rounded-xl bg-[#eceae4] text-[#262421] flex flex-col items-center justify-center gap-2 p-3 text-center">
                    <QrCode className="w-14 h-14 text-[#262421]" strokeWidth={1.6} />
                    <span className="text-[10px] font-bold leading-tight">
                      Configura <code className="bg-black/10 px-1 rounded">nequiQrUrl</code> en config.js
                    </span>
                  </div>
                )}
                <span className="text-[11px] text-[#9e9a93] mt-2.5">
                  Titular: <strong className="text-[#eae6e0]">{CONFIG.donations.nequiHolder}</strong>
                </span>
              </div>

              {/* Número Nequi con copiar */}
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#383531] border border-white/10">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9e9a93] font-bold">
                    Número Nequi
                  </div>
                  <div className="text-base font-mono font-extrabold text-[#f5b942] tracking-wider">
                    {CONFIG.donations.nequiNumber}
                  </div>
                </div>
                <button
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    copied
                      ? 'bg-[#81b64c] text-[#1c2414]'
                      : 'bg-[#f5b942] hover:bg-[#ffc654] text-[#262421]'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? '¡Copiado!' : 'Copiar número'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center py-4 space-y-4">
              <CheessLogo size={64} className="rounded-2xl shadow-lg" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#f2eee7]">¡Invítale un trozo de queso a Cheess!</h3>
                <p className="text-xs text-[#a6a097] max-w-xs leading-relaxed">
                  Tu apoyo nos ayuda a pagar el dominio y seguir creando entrenadores IA, modos de juego y mejoras sin publicidad invasiva.
                </p>
              </div>
              <a
                href={CONFIG.donations.kofiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] font-extrabold text-sm shadow-lg transition-all"
              >
                <Heart className="w-4 h-4 fill-current" />
                Apoyar en Ko-fi
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
