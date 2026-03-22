import { http } from 'lib/http';
import type { FetchRoomsResponse } from 'models/room.dto';

export function fetchRooms() {
  return http.get<FetchRoomsResponse>('/api/rooms');
}
