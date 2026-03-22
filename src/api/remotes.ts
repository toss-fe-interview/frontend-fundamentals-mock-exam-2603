import { http } from 'api/http';
import type { RoomDto, ReservationDto, CreateReservationRequestDto, CreateReservationResponseDto } from 'api/types';

export function getRooms() {
  return http.get<RoomDto[]>('/api/rooms');
}

export function getReservations(date: string) {
  return http.get<ReservationDto[]>(`/api/reservations?date=${date}`);
}

export function createReservation(data: CreateReservationRequestDto) {
  return http.post<CreateReservationRequestDto, CreateReservationResponseDto>('/api/reservations', data);
}

export function getMyReservations() {
  return http.get<ReservationDto[]>('/api/my-reservations');
}

export function cancelReservation(id: string) {
  return http.delete<{ ok: boolean }>(`/api/reservations/${id}`);
}
