import { http } from 'api/http';
import {
  CancelReservationResponse,
  CreateReservationInput,
  CreateReservationResponse,
  Reservation,
  Room,
} from 'features/reservation/types';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}

export function getReservations(date: string) {
  return http.get<Reservation[]>(`/api/reservations?date=${date}`);
}

export function createReservation(data: CreateReservationInput) {
  return http.post<CreateReservationInput, CreateReservationResponse>('/api/reservations', data);
}

export function getMyReservations() {
  return http.get<Reservation[]>('/api/my-reservations');
}

export function cancelReservation(id: string) {
  return http.delete<CancelReservationResponse>(`/api/reservations/${id}`);
}
