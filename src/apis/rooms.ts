import { http } from './http';
import type { Room } from 'models/room.model';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}
