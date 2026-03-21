import { http } from '@/remotes/http';

export type RoomResponse = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};

function getRooms() {
  return http.get<RoomResponse[]>('/api/rooms');
}

export const roomApi = {
  getRooms,
};
