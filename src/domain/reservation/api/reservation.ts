import { http } from '@/remotes/http';

function getReservations(date: string) {
  return http.get<
    { id: string; roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }[]
  >(`/api/reservations?date=${date}`);
}

function createReservation(data: {
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}) {
  return http.post<typeof data, { ok: boolean; reservation?: unknown; code?: string; message?: string }>(
    '/api/reservations',
    data
  );
}

function getMyReservations() {
  return http.get<
    { id: string; roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }[]
  >('/api/my-reservations');
}

function cancelReservation(id: string) {
  return http.delete<{ ok: boolean }>(`/api/reservations/${id}`);
}

export const reservationApi = {
  getReservations,
  createReservation,
  getMyReservations,
  cancelReservation,
};
