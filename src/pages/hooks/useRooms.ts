import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';
import { roomKeys } from 'pages/queryKeys';
import { Room } from 'pages/types';

export function useRooms() {
  const { data: rooms = [] } = useQuery<Room[]>(roomKeys.all, getRooms);
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);
  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? roomId;
  return { rooms, floors, getRoomName };
}
