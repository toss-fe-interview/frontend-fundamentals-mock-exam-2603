import { http } from 'pages/http';
import type { Reservation, Room } from '_tosslib/server/types';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}

export function getReservations(date: string) {
  return http.get<Reservation[]>(`/api/reservations?date=${date}`);
}

export function createReservation(data: Pick<Reservation, 'roomId' | 'date' | 'start' | 'end' | 'attendees' | 'equipment'>) {
  return http.post<typeof data, { ok: boolean; reservation?: Reservation; code?: string; message?: string }>(
    '/api/reservations',
    data
  );
}

export function getMyReservations() {
  return http.get<Reservation[]>('/api/my-reservations');
}

export function cancelReservation(id: string) {
  return http.delete<{ ok: boolean }>(`/api/reservations/${id}`);
}
