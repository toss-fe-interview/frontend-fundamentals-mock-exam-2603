// Re-export canonical types from _tosslib and add API-specific types

export type { Equipment, Room, Reservation } from '../_tosslib/server/types';

export interface CreateReservationRequest {
  roomId: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  attendees: number;
  equipment: import('../_tosslib/server/types').Equipment[];
}

export type CreateReservationResponse =
  | { ok: true; reservation: import('../_tosslib/server/types').Reservation }
  | { ok: false; code: 'CONFLICT' | 'INVALID' | 'NOT_FOUND'; message: string };
