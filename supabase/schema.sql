-- =====================================================================
-- CHEESS — Esquema SQL para Supabase (Plan Gratuito)
-- Pega y ejecuta este script completo en el SQL Editor de tu proyecto.
-- =====================================================================

-- 1. Extensiones útiles
create extension if not exists "pgcrypto";

-- 2. Tabla de perfiles de usuario
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null default ('Jugador_' || substr(md5(random()::text), 1, 6)),
  avatar text not null default 'cheess',
  elo_bullet integer not null default 1200,
  elo_blitz integer not null default 1200,
  elo_rapid integer not null default 1200,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabla de partidas guardadas (para historial y Modo Revisión)
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pgn text not null,
  fen text not null default '',
  result text not null check (result in ('win', 'loss', 'draw', 'paused')),
  termination text not null default '',
  player_color text not null default 'w' check (player_color in ('w', 'b')),
  opponent_name text not null default 'Cheess',
  opponent_elo integer not null default 1200,
  mode text not null default 'bot' check (mode in ('bot', 'coach', 'online', 'local')),
  time_control text not null default '10+0',
  category text not null default 'rapid' check (category in ('bullet', 'blitz', 'rapid')),
  accuracy_white numeric(5,2),
  accuracy_black numeric(5,2),
  moves_count integer not null default 0,
  move_evals jsonb default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Índices para consultas rápidas
create index if not exists idx_games_user_created on public.games (user_id, created_at desc);
create index if not exists idx_profiles_username on public.profiles (username);

-- 5. Función y trigger para crear automáticamente el perfil al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  final_name text;
begin
  raw_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'jugador'), '@', 1)
  );
  raw_name := regexp_replace(raw_name, '[^a-zA-Z0-9_]', '_', 'g');
  final_name := left(raw_name, 18) || '_' || substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.profiles (id, username, avatar, elo_bullet, elo_blitz, elo_rapid)
  values (
    new.id,
    final_name,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', 'player'),
    1200,
    1200,
    1200
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Trigger para actualizar updated_at en profiles
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 7. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.games enable row level security;

-- Políticas de profiles
drop policy if exists "Perfiles visibles públicamente" on public.profiles;
create policy "Perfiles visibles públicamente"
  on public.profiles for select
  using (true);

drop policy if exists "Usuarios insertan su propio perfil" on public.profiles;
create policy "Usuarios insertan su propio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Usuarios actualizan su propio perfil" on public.profiles;
create policy "Usuarios actualizan su propio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Políticas de games
drop policy if exists "Usuarios ven sus propias partidas" on public.games;
create policy "Usuarios ven sus propias partidas"
  on public.games for select
  using (auth.uid() = user_id);

drop policy if exists "Usuarios guardan sus propias partidas" on public.games;
create policy "Usuarios guardan sus propias partidas"
  on public.games for insert
  with check (auth.uid() = user_id);

drop policy if exists "Usuarios actualizan sus propias partidas" on public.games;
create policy "Usuarios actualizan sus propias partidas"
  on public.games for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Usuarios eliminan sus propias partidas" on public.games;
create policy "Usuarios eliminan sus propias partidas"
  on public.games for delete
  using (auth.uid() = user_id);
