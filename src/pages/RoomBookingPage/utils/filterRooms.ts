import type { Room, Reservation } from 'pages/model/types';
import type { BookingFilters } from '../hooks/useBookingFilters';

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

export function validateBookingFilters(filters: BookingFilters): string | null {
  if (!filters.startTime || !filters.endTime) return null;
  if (filters.endTime <= filters.startTime) return '종료 시간은 시작 시간보다 늦어야 합니다.';
  if (filters.attendees < 1) return '참석 인원은 1명 이상이어야 합니다.';
  return null;
}
