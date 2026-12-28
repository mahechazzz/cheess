import React from 'react';
import {
  Gamepad2,
  BookOpen,
  Bot,
  Users,
  Archive,
  Heart,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
} from 'lucide-react';
import { CheessLogo } from './CheessLogo';

const NAV_ITEMS = [
  { id: 'play', label: 'Jugar', icon: Gamepad2 },
  { id: 'learn', label: 'Aprender', icon: BookOpen },
  { id: 'bots', label: 'Bots', icon: Bot },
  { id: 'online', label: 'Amigos', icon: Users },
  { id: 'archive', label: 'Archivo', icon: Archive },
];

export function Sidebar({
  activeView,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onOpenDonate,
  onOpenSettings,
  onOpenAuth,
  onSignOut,
  profile,
}) {
  return (
    <>
      {/* Sidebar escritorio colapsable */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-[#211f1c] border-r border-white/8 transition-all duration-200 select-none ${
          collapsed ? 'w-[68px]' : 'w-[208px]'
        }`}
      >
        {/* Logo + Marca */}
        <div className="flex items-center justify-between px-3 py-4 border-b border-white/6">
          <button
            onClick={() => onNavigate('play')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0"
          >
            <CheessLogo size={36} className="shrink-0 rounded-xl shadow-md" />
            {!collapsed && (
              <div className="flex flex-col items-start leading-none">
                <span className="text-lg font-extrabold tracking-tight text-[#f5b942]">
                  Cheess
                </span>
                <span className="text-[10px] font-medium text-[#9e9a93] tracking-wide">
                  CHESS + CHEESE
                </span>
              </div>
            )}
          </button>
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-[#9e9a93] hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
            title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 flex flex-col gap-1 p-2.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                  active
                    ? 'bg-[#36332f] text-[#f5b942] shadow-sm border border-[#f5b942]/20'
                    : 'text-[#bfb9b0] hover:text-white hover:bg-white/6 border border-transparent'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.3 : 1.9} />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}

          <div className="my-2 border-t border-white/6" />

          {/* Apoyar / Donar */}
          <button
            onClick={onOpenDonate}
            title={collapsed ? 'Apoyar / Donar' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-[#f5b942] hover:bg-[#f5b942]/12 transition-all cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <Heart className="w-5 h-5 shrink-0" strokeWidth={2} />
            {!collapsed && <span className="truncate">Apoyar / Donar</span>}
          </button>

          {/* Ajustes */}
          <button
            onClick={onOpenSettings}
            title={collapsed ? 'Ajustes' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-[#bfb9b0] hover:text-white hover:bg-white/6 transition-all cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <Settings className="w-5 h-5 shrink-0" strokeWidth={1.9} />
            {!collapsed && <span className="truncate">Ajustes</span>}
          </button>
        </nav>

        {/* Footer: Usuario / Auth */}
        <div className="p-2.5 border-t border-white/6">
          {profile && !profile.isGuest ? (
            <div className={`flex items-center gap-2 p-2 rounded-xl bg-[#2c2a27] ${collapsed ? 'flex-col' : ''}`}>
              <div className="w-8 h-8 rounded-lg bg-[#f5b942] text-[#262421] flex items-center justify-center font-extrabold text-sm shrink-0">
                {profile.username?.[0]?.toUpperCase() || 'P'}
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-[#f2eee7] truncate">{profile.username}</div>
                  <div className="text-[10px] text-[#9e9a93]">Rápida {profile.elo_rapid}</div>
                </div>
              )}
              <button
                onClick={onSignOut}
                className="p-1.5 rounded-lg text-[#9e9a93] hover:text-[#f25c58] hover:bg-white/6 transition-colors cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#f5b942] hover:bg-[#ffc654] text-[#262421] font-bold text-sm transition-colors cursor-pointer ${
                collapsed ? 'px-2' : ''
              }`}
              title={collapsed ? 'Iniciar sesión' : undefined}
            >
              <LogIn className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Iniciar sesión</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Barra de navegación inferior para móviles */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#211f1c]/95 backdrop-blur-md border-t border-white/10 flex items-center justify-around px-1 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                active ? 'text-[#f5b942]' : 'text-[#9e9a93]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.9} />
              <span>{label}</span>
            </button>
          );
        })}
        <button
          onClick={onOpenDonate}
          className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-semibold text-[#f5b942]"
        >
          <Heart className="w-5 h-5" />
          <span>Apoyar</span>
        </button>
      </nav>
    </>
  );
}
