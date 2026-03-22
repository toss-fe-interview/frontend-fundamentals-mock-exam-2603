import { http } from 'pages/http';
import type { FetchRoomsResponse } from 'models/room.dto';

export function fetchRooms() {
  return http.get<FetchRoomsResponse>('/api/rooms');
}
