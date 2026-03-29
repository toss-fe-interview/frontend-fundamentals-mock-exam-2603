import { http } from 'pages/http';
import type { Room, Reservation, Equipment } from '_tosslib/server/types';

export const queryKeys = {
  rooms: {
    all: ['rooms'] as const,
  },
  reservations: {
    all: ['reservations'] as const,
    byDate: (date: string) => ['reservations', date] as const,
  },
  myReservations: {
    all: ['myReservations'] as const,
  },
};

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}

export function getReservations(date: string) {
  return http.get<Reservation[]>(`/api/reservations?date=${date}`);
}


type CreateReservationRequest = {
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: Equipment[];
};

type CreateReservationResponse =
  | { ok: true; reservation: Reservation }
  | { ok: false; code: 'CONFLICT' | 'INVALID' | 'NOT_FOUND'; message: string };

export function createReservation(data: CreateReservationRequest) {
  return http.post<CreateReservationRequest, CreateReservationResponse>('/api/reservations', data);
}

export function getMyReservations() {
  return http.get<Reservation[]>('/api/my-reservations');
}

export function cancelReservation(id: string) {
  return http.delete<{ ok: boolean }>(`/api/reservations/${id}`);
}
