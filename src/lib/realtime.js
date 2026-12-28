import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Gestor de salas online por código o enlace usando Supabase Realtime (Broadcast / Presence).
 */
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class OnlineRoomManager {
  constructor() {
    this.channel = null;
    this.roomCode = null;
  }

  isAvailable() {
    return isSupabaseConfigured && Boolean(supabase);
  }

  joinRoom(roomCode, playerMeta, handlers = {}) {
    this.leaveRoom();
    if (!this.isAvailable()) {
      handlers.onStatus?.('unconfigured');
      return false;
    }

    this.roomCode = roomCode.toUpperCase();
    const channelName = `cheess-room-${this.roomCode}`;

    this.channel = supabase.channel(channelName, {
      config: {
        broadcast: { self: false },
        presence: { key: playerMeta.id || `p-${Math.random().toString(36).slice(2, 8)}` },
      },
    });

    this.channel
      .on('broadcast', { event: 'move' }, ({ payload }) => handlers.onMove?.(payload))
      .on('broadcast', { event: 'resign' }, ({ payload }) => handlers.onResign?.(payload))
      .on('broadcast', { event: 'draw_offer' }, ({ payload }) => handlers.onDrawOffer?.(payload))
      .on('broadcast', { event: 'draw_accept' }, ({ payload }) => handlers.onDrawAccept?.(payload))
      .on('broadcast', { event: 'rematch' }, ({ payload }) => handlers.onRematch?.(payload))
      .on('broadcast', { event: 'chat' }, ({ payload }) => handlers.onChat?.(payload))
      .on('presence', { event: 'sync' }, () => {
        const state = this.channel?.presenceState() || {};
        const players = Object.values(state).flat();
        handlers.onPresence?.(players);
      })
      .subscribe(async (status) => {
        handlers.onStatus?.(status);
        if (status === 'SUBSCRIBED') {
          await this.channel.track({
            id: playerMeta.id,
            username: playerMeta.username,
            elo: playerMeta.elo,
            joinedAt: Date.now(),
          });
        }
      });

    return true;
  }

  sendEvent(event, payload) {
    if (!this.channel) return;
    this.channel.send({ type: 'broadcast', event, payload });
  }

  leaveRoom() {
    if (this.channel && supabase) {
      try {
        supabase.removeChannel(this.channel);
      } catch {
        // noop
      }
      this.channel = null;
      this.roomCode = null;
    }
  }
}

export const onlineRoom = new OnlineRoomManager();
