import { http } from 'shared/api/http';
import { Room } from '../model/types';

export function getRooms() {
  return http.get<Room[]>('/api/rooms');
}
