import { API_BASE } from 'constants/https';
import { http } from 'pages/http';
import { Reservation, ReservationPayload, Room } from 'types/reservations';

export const RESERVATION_ENDPOINT = {
  rooms: `${API_BASE}/rooms`,
  reservations: `${API_BASE}/reservations`,
  reservationsByDate: (date: string) => `${API_BASE}/reservations?date=${date}`,
  reservationDetail: (id: string) => `${API_BASE}/reservations/${id}`,
  myReservations: `${API_BASE}/my-reservations`,
} as const;

export const getRooms = () => http.get<Room[]>(RESERVATION_ENDPOINT.rooms);

export const getReservations = (date: string) => http.get<Reservation[]>(RESERVATION_ENDPOINT.reservationsByDate(date));

export const createReservation = (data: ReservationPayload) =>
  http.post<ReservationPayload, { ok: boolean }>(RESERVATION_ENDPOINT.reservations, data);

export const cancelReservation = (id: string) =>
  http.delete<{ ok: boolean }>(RESERVATION_ENDPOINT.reservationDetail(id));

export const getMyReservations = () => http.get<Reservation[]>(RESERVATION_ENDPOINT.myReservations);
