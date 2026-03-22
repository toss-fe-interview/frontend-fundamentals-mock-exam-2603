import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';
import type { Room } from '../types';

export function useRooms() {
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);

  const floors = useMemo(
    () => [...new Set(rooms.map((r: Room) => r.floor))].sort((a, b) => a - b),
    [rooms]
  );

  const getRoomName = (roomId: string) =>
    rooms.find((r: Room) => r.id === roomId)?.name ?? roomId;

  return { rooms, floors, getRoomName };
}
