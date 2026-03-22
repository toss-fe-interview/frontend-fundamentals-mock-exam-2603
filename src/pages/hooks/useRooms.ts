import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';
import type { Room } from 'pages/types';

export function useRooms() {
  return useQuery<Room[]>(['rooms'], getRooms);
}
