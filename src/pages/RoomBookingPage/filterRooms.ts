import type { Room, Reservation } from 'pages/types';
import type { BookingFilters } from './useBookingFilters';

const hasEnoughCapacity = (room: Room, filters: BookingFilters) => room.capacity >= filters.attendees;

const hasRequiredEquipment = (room: Room, filters: BookingFilters) =>
  filters.equipment.every(eq => room.equipment.includes(eq));

const isOnPreferredFloor = (room: Room, filters: BookingFilters) =>
  filters.preferredFloor === null || room.floor === filters.preferredFloor;

const hasNoConflict = (room: Room, filters: BookingFilters, reservations: Reservation[]) =>
  !reservations.some(
    r => r.roomId === room.id && r.date === filters.date && r.start < filters.endTime && r.end > filters.startTime
  );

const sortByFloorAndName = (a: Room, b: Room) => {
  if (a.floor !== b.floor) return a.floor - b.floor;
  return a.name.localeCompare(b.name);
};

export function getAvailableRooms(rooms: Room[], reservations: Reservation[], filters: BookingFilters): Room[] {
  return rooms
    .filter(
      room =>
        hasEnoughCapacity(room, filters) &&
        hasRequiredEquipment(room, filters) &&
        isOnPreferredFloor(room, filters) &&
        hasNoConflict(room, filters, reservations)
    )
    .sort(sortByFloorAndName);
}

export function getFloors(rooms: Room[]): number[] {
  return [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);
}
