import { http } from '@/apis/http';
import type { Room } from '@/types/reservation.types';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}
