import React, { useState } from 'react';
import { X, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CheessLogo } from './CheessLogo';

export function AuthModal({ onClose, onGuestContinue, onAuthSuccess }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase aún no está configurado en .env. Puedes continuar como invitado y tus partidas se guardarán en este dispositivo.');
      return;
    }
    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (authErr) {
      setError(authErr.message);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu archivo .env para usar cuentas en la nube.');
      return;
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onAuthSuccess?.(data.user);
        onClose();
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: username || email.split('@')[0] },
          },
        });
        if (err) throw err;
        if (data.session) {
          onAuthSuccess?.(data.user);
          onClose();
        } else {
          setInfo('¡Cuenta creada! Revisa tu correo para confirmar tu cuenta y luego inicia sesión.');
        }
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error al autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#302e2b] border border-white/12 rounded-2xl shadow-2xl overflow-hidden animate-pop-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 bg-[#282623]">
          <div className="flex items-center gap-2.5">
            <CheessLogo size={32} className="rounded-lg" />
            <div>
              <h2 className="text-base font-extrabold text-[#f2eee7] leading-tight">Bienvenido a Cheess</h2>
              <p className="text-[11px] text-[#9e9a93]">Guarda tu progreso y juega online</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#9e9a93] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!isSupabaseConfigured && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f5b942]/12 border border-[#f5b942]/30 text-xs text-[#f8d78b]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#f5b942]" />
              <span>
                Modo local activo (sin llaves de Supabase). Usa <strong>Continuar como invitado</strong> para jugar y guardar partidas en tu navegador.
              </span>
            </div>
          )}

          {/* Botón Google OAuth */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl bg-white hover:bg-[#f2f2f2] text-[#262421] font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            Continuar con Google
          </button>

          <div className="flex items-center gap-2 text-[11px] text-[#8a857e]">
            <div className="h-px flex-1 bg-white/10" />
            <span>o con correo</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Pestañas Login / Registro */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#262421]">
            <button
              onClick={() => { setTab('login'); setError(''); }}
              className={`py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'login' ? 'bg-[#3c3935] text-[#f5b942]' : 'text-[#9e9a93]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              onClick={() => { setTab('register'); setError(''); }}
              className={`py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                tab === 'register' ? 'bg-[#3c3935] text-[#f5b942]' : 'text-[#9e9a93]'
              }`}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {tab === 'register' && (
              <div className="relative">
                <User className="w-4 h-4 text-[#8a857e] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nombre de usuario"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#383531] border border-white/10 text-sm text-[#f2eee7] placeholder:text-[#7f7a73] focus:outline-none focus:border-[#f5b942]"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8a857e] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#383531] border border-white/10 text-sm text-[#f2eee7] placeholder:text-[#7f7a73] focus:outline-none focus:border-[#f5b942]"
              />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8a857e] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña (mín. 6 caracteres)"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#383531] border border-white/10 text-sm text-[#f2eee7] placeholder:text-[#7f7a73] focus:outline-none focus:border-[#f5b942]"
              />
            </div>

            {error && <p className="text-xs text-[#f25c58] font-medium">{error}</p>}
            {info && <p className="text-xs text-[#81b64c] font-medium">{info}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] font-extrabold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Procesando...' : tab === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>

          <button
            onClick={() => {
              onGuestContinue?.();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-[#3b3834] hover:bg-[#494540] border border-white/10 text-xs font-bold text-[#e2ddd5] transition-colors cursor-pointer"
          >
            Continuar como invitado
          </button>
        </div>
      </div>
    </div>
  );
}
