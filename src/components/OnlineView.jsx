import React, { useState } from 'react';
import { Users, Copy, Check, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { generateRoomCode } from '../lib/realtime';
import { isSupabaseConfigured } from '../lib/supabase';

export function OnlineView({ onStartOnlineRoom }) {
  const [roomCode, setRoomCode] = useState(generateRoomCode());
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/?room=${roomCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#f2eee7] flex items-center gap-2.5">
          <Users className="w-6 h-6 text-[#f5b942]" />
          Juega Online con Amigos
        </h1>
        <p className="text-xs text-[#9e9a93] mt-1">
          Crea una sala privada y comparte el enlace o código de 6 caracteres. Powered by Supabase Realtime.
        </p>
      </div>

      {!isSupabaseConfigured && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#f5b942]/12 border border-[#f5b942]/30 text-xs text-[#f8d78b]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#f5b942]" />
          <span>
            Aún no has configurado <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en <code>.env</code>. Las salas en tiempo real se activarán automáticamente en cuanto agregues tus llaves gratuitas de Supabase.
          </span>
        </div>
      )}

      {/* Crear sala */}
      <div className="rounded-2xl bg-[#302e2b] border border-white/8 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#f2eee7]">Crear sala privada</h2>
          <button
            onClick={() => setRoomCode(generateRoomCode())}
            className="inline-flex items-center gap-1 text-xs text-[#9e9a93] hover:text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Generar otro
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 py-3 px-4 rounded-xl bg-[#262421] border border-[#f5b942]/40 font-mono text-xl font-extrabold tracking-[0.25em] text-center text-[#f5b942]">
            {roomCode}
          </div>
          <button
            onClick={handleCopyLink}
            className={`px-4 py-3 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              copied ? 'bg-[#81b64c] text-[#1c2414]' : 'bg-[#3e3b36] hover:bg-[#4e4a44] text-[#eae6e0]'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado' : 'Copiar link'}
          </button>
        </div>

        <p className="text-[11px] text-[#9e9a93] break-all font-mono bg-[#262421] px-3 py-2 rounded-lg">
          {shareUrl}
        </p>

        <button
          onClick={() => onStartOnlineRoom(roomCode, 'w')}
          className="w-full py-3 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          Entrar como anfitrión (Blancas)
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Unirse */}
      <div className="rounded-2xl bg-[#302e2b] border border-white/8 p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#f2eee7]">Unirse con un código</h2>
        <div className="flex items-center gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="EJ: A7K9P2"
            className="flex-1 px-4 py-3 rounded-xl bg-[#262421] border border-white/10 font-mono text-base uppercase tracking-widest text-[#f2eee7] placeholder:text-[#7a756e] focus:outline-none focus:border-[#f5b942]"
          />
          <button
            disabled={joinCode.length < 4}
            onClick={() => onStartOnlineRoom(joinCode, 'b')}
            className="px-5 py-3 rounded-xl bg-[#5c9ce6] hover:bg-[#71b1f7] disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
          >
            Unirse
          </button>
        </div>
      </div>
    </div>
  );
}
