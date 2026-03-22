import { http } from '@/apis/http';
import type { Room } from '@/types/room.types';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}
