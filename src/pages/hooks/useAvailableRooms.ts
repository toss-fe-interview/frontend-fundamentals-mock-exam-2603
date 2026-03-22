import { useMemo } from 'react';
import type { Room, Reservation, Equipment } from 'pages/types';

interface FilterParams {
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
  startTime: string;
  endTime: string;
  date: string;
}

export function useAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  filter: FilterParams,
  enabled: boolean
) {
  return useMemo(() => {
    if (!enabled) return [];

    return rooms
      .filter(room => {
        if (room.capacity < filter.attendees) return false;
        if (!filter.equipment.every(eq => room.equipment.includes(eq))) return false;
        if (filter.preferredFloor !== null && room.floor !== filter.preferredFloor) return false;

        const hasConflict = reservations.some(
          r => r.roomId === room.id && r.date === filter.date && r.start < filter.endTime && r.end > filter.startTime
        );
        return !hasConflict;
      })
      .sort((a, b) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.name.localeCompare(b.name);
      });
  }, [rooms, reservations, filter, enabled]);
}
