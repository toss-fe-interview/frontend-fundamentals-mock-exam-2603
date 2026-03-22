import { useMemo } from 'react';
import type { Room, Reservation } from '@/_tosslib/server/types';

interface FilterParams {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
  isFilterComplete: boolean;
}

export function useAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  { date, startTime, endTime, attendees, equipment, preferredFloor, isFilterComplete }: FilterParams
) {
  return useMemo(() => {
    if (!isFilterComplete) return [];
    return rooms
      .filter((room: Room) => {
        if (room.capacity < attendees) return false;
        const roomEquipSet = new Set<string>(room.equipment as string[]);
        if (!equipment.every(eq => roomEquipSet.has(eq))) return false;
        if (preferredFloor !== null && room.floor !== preferredFloor) return false;
        const hasConflict = reservations.some(
          (r: Reservation) => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
        );
        if (hasConflict) return false;
        return true;
      })
      .sort((a: Room, b: Room) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.name.localeCompare(b.name);
      });
  }, [rooms, reservations, date, startTime, endTime, attendees, equipment, preferredFloor, isFilterComplete]);
}
