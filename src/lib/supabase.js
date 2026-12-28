import { createClient } from '@supabase/supabase-js';
import { CONFIG } from '../config/config';

const url = CONFIG.supabase.url?.trim();
const anonKey = CONFIG.supabase.anonKey?.trim();

export const isSupabaseConfigured = Boolean(
  url &&
  anonKey &&
  url.startsWith('http') &&
  !url.includes('tu-proyecto.supabase.co') &&
  !anonKey.includes('tu-clave-publica')
);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;
