import { useSuspenseRooms, useSuspenseReservations } from 'hooks/queries';
import type { FilterValues } from '../components/BookingFilter/BookingFilterForm';

export function useAvailableRooms(filters: FilterValues) {
  const { data: rooms } = useSuspenseRooms();
  const { data: reservations } = useSuspenseReservations(filters.date);

  const availableRooms = rooms
    .filter((room: { id: string; capacity: number; equipment: string[]; floor: number }) => {
      if (room.capacity < filters.attendees) return false;
      if (!filters.equipment.every(eq => room.equipment.includes(eq))) return false;
      if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;
      const hasConflict = reservations.some(
        (r: { roomId: string; date: string; start: string; end: string }) =>
          r.roomId === room.id &&
          r.date === filters.date &&
          r.start < filters.endTime &&
          r.end > filters.startTime
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((a: { floor: number; name: string }, b: { floor: number; name: string }) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });

  return availableRooms;
}
