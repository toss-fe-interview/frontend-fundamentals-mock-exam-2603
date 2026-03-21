import { CustomError, http } from '@/remotes/http';
import { AxiosError } from 'axios';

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
  return http
    .post<typeof data, { ok: boolean; reservation?: unknown; code?: string; message?: string }>(
      '/api/reservations',
      data
    )
    .then(res => {
      if (res?.ok) return;
      else throw new CustomError({ message: res.message });
    })
    .catch((err: AxiosError | CustomError) => {
      // TODO: @/remotes/http 한 곳에서 핸들링 하도록
      if (err instanceof AxiosError) {
        const data = err.response?.data as { message: string };
        throw new CustomError({ message: data.message });
      } else {
        throw err;
      }
    });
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
