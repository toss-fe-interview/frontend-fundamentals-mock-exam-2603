import { useMemo } from 'react';
import type { Room, Reservation } from 'pages/remotes';
import type { BookingFilter } from './useBookingFilter';

export function validateFilter(filter: BookingFilter): string | null {
  const hasTimeInputs = filter.startTime !== '' && filter.endTime !== '';
  if (!hasTimeInputs) return null;
  if (filter.endTime <= filter.startTime) return '종료 시간은 시작 시간보다 늦어야 합니다.';
  if (filter.attendees < 1) return '참석 인원은 1명 이상이어야 합니다.';
  return null;
}

export function useAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  filter: BookingFilter,
) {
  const validationError = validateFilter(filter);
  const isFilterComplete =
    filter.startTime !== '' && filter.endTime !== '' && validationError === null;

  const availableRooms = useMemo(() => {
    if (!isFilterComplete) return [];
    return rooms
      .filter(room => {
        if (room.capacity < filter.attendees) return false;
        if (!filter.equipment.every(eq => room.equipment.includes(eq))) return false;
        if (filter.preferredFloor !== null && room.floor !== filter.preferredFloor) return false;
        const hasConflict = reservations.some(
          r => r.roomId === room.id && r.date === filter.date
            && r.start < filter.endTime && r.end > filter.startTime,
        );
        return !hasConflict;
      })
      .sort((a, b) => a.floor !== b.floor ? a.floor - b.floor : a.name.localeCompare(b.name));
  }, [rooms, reservations, filter, isFilterComplete]);

  const floors = useMemo(
    () => [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b),
    [rooms],
  );

  return { validationError, isFilterComplete, availableRooms, floors };
}
