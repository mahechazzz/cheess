import { supabase, isSupabaseConfigured } from './supabase';
import { DEFAULT_SETTINGS } from '../config/config';

const KEYS = {
  PROFILE: 'cheess_guest_profile_v1',
  GAMES: 'cheess_saved_games_v1',
  SETTINGS: 'cheess_settings_v1',
};

export function createGuestProfile() {
  return {
    id: 'guest',
    username: 'Player',
    avatar: 'player',
    elo_bullet: 1200,
    elo_blitz: 1200,
    elo_rapid: 1200,
    isGuest: true,
  };
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // noop
  }
}

export async function loadProfile(user) {
  if (!user) {
    try {
      const raw = localStorage.getItem(KEYS.PROFILE);
      return raw ? { ...createGuestProfile(), ...JSON.parse(raw), isGuest: true } : createGuestProfile();
    } catch {
      return createGuestProfile();
    }
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, avatar, elo_bullet, elo_blitz, elo_rapid')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      return { ...data, email: user.email, isGuest: false };
    }
  }

  return {
    id: user.id,
    username: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Player',
    avatar: user.user_metadata?.avatar_url || 'player',
    email: user.email,
    elo_bullet: 1200,
    elo_blitz: 1200,
    elo_rapid: 1200,
    isGuest: false,
  };
}

export async function saveProfileUpdate(profile, updates) {
  const next = { ...profile, ...updates };
  if (profile.isGuest || !isSupabaseConfigured || !supabase) {
    try {
      localStorage.setItem(KEYS.PROFILE, JSON.stringify(next));
    } catch {
      // noop
    }
    return next;
  }

  await supabase.from('profiles').update(updates).eq('id', profile.id);
  return next;
}

export async function listSavedGames(userId) {
  const localGames = (() => {
    try {
      const raw = localStorage.getItem(KEYS.GAMES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();

  if (!userId || userId === 'guest' || !isSupabaseConfigured || !supabase) {
    return localGames;
  }

  const { data, error } = await supabase
    .from('games')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return localGames;
  return data;
}

export async function saveGameRecord(game, userId) {
  const record = {
    id: game.id || `local-${Date.now()}`,
    pgn: game.pgn || '',
    fen: game.fen || '',
    result: game.result || 'paused',
    termination: game.termination || '',
    player_color: game.player_color || 'w',
    opponent_name: game.opponent_name || 'Cheess',
    opponent_elo: game.opponent_elo ?? 1200,
    mode: game.mode || 'bot',
    time_control: game.time_control || '10+0',
    category: game.category || 'rapid',
    accuracy_white: game.accuracy_white ?? null,
    accuracy_black: game.accuracy_black ?? null,
    moves_count: game.moves_count ?? 0,
    move_evals: game.move_evals || [],
    created_at: game.created_at || new Date().toISOString(),
  };

  // Guardamos siempre copia local rápida
  try {
    const existing = JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]');
    const filtered = existing.filter((g) => g.id !== record.id);
    const updated = [record, ...filtered].slice(0, 60);
    localStorage.setItem(KEYS.GAMES, JSON.stringify(updated));
  } catch {
    // noop
  }

  if (userId && userId !== 'guest' && isSupabaseConfigured && supabase) {
    const payload = {
      user_id: userId,
      pgn: record.pgn,
      fen: record.fen,
      result: record.result,
      termination: record.termination,
      player_color: record.player_color,
      opponent_name: record.opponent_name,
      opponent_elo: record.opponent_elo,
      mode: record.mode,
      time_control: record.time_control,
      category: record.category,
      accuracy_white: record.accuracy_white,
      accuracy_black: record.accuracy_black,
      moves_count: record.moves_count,
      move_evals: record.move_evals,
    };
    const { data, error } = await supabase.from('games').insert(payload).select().maybeSingle();
    if (!error && data) return data;
  }

  return record;
}

export async function deleteGameRecord(gameId, userId) {
  try {
    const existing = JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]');
    localStorage.setItem(KEYS.GAMES, JSON.stringify(existing.filter((g) => g.id !== gameId)));
  } catch {
    // noop
  }

  if (userId && userId !== 'guest' && isSupabaseConfigured && supabase && !String(gameId).startsWith('local-')) {
    await supabase.from('games').delete().eq('id', gameId).eq('user_id', userId);
  }
}
