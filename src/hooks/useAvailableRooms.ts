import type { Room, Reservation } from '../types/reservation';
import type { BookingFilters } from './useBookingFilters';

export function filterAvailableRooms(rooms: Room[], reservations: Reservation[], filters: BookingFilters): Room[] {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = filters;

  return rooms
    .filter((room: Room) => {
      if (room.capacity < attendees) return false;
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;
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
}

export function useAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  filters: BookingFilters,
  isFilterComplete: boolean
): Room[] {
  if (!isFilterComplete) return [];
  return filterAvailableRooms(rooms, reservations, filters);
}
