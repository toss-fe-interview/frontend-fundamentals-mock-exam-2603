import { z } from 'zod';
import { http } from 'pages/api/http';
import { Room, Reservation } from 'pages/model/types';
import {
  RoomSchema,
  ReservationSchema,
  CreateReservationResponseSchema,
  CancelReservationResponseSchema,
} from 'pages/model/schemas';

export async function getRooms(): Promise<Room[]> {
  const data = await http.get('/api/rooms');
  return z.array(RoomSchema).parse(data);
}

export async function getReservations(date: string): Promise<Reservation[]> {
  const data = await http.get(`/api/reservations?date=${date}`);
  return z.array(ReservationSchema).parse(data);
}

export async function createReservation(data: Omit<Reservation, 'id'>) {
  const res = await http.post('/api/reservations', data);
  return CreateReservationResponseSchema.parse(res);
}

export async function getMyReservations(): Promise<Reservation[]> {
  const data = await http.get('/api/my-reservations');
  return z.array(ReservationSchema).parse(data);
}

export async function cancelReservation(id: string) {
  const res = await http.delete(`/api/reservations/${id}`);
  return CancelReservationResponseSchema.parse(res);
}
