import { http } from '@/remotes/http';

function getRooms() {
  return http.get<{ id: string; name: string; floor: number; capacity: number; equipment: string[] }[]>('/api/rooms');
}

export const roomApi = {
  getRooms,
};
