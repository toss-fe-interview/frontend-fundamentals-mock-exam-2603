import { RoomBookingAvailabilityInput } from '../types';

export function useRoomBookingAvailability({ rooms, reservations, filters }: RoomBookingAvailabilityInput) {
  let validationError: string | null = null;
  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';

  if (hasTimeInputs) {
    if (filters.endTime <= filters.startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (filters.attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  const isFilterComplete = hasTimeInputs && !validationError;
  const floors = [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b);

  const availableRooms = isFilterComplete
    ? rooms
        .filter(room => {
          if (room.capacity < filters.attendees) return false;
          if (!filters.equipment.every(equipment => room.equipment.includes(equipment))) return false;
          if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;

          const hasConflict = reservations.some(
            reservation =>
              reservation.roomId === room.id &&
              reservation.date === filters.date &&
              reservation.start < filters.endTime &&
              reservation.end > filters.startTime
          );

          return !hasConflict;
        })
        .sort((a, b) => {
          if (a.floor !== b.floor) return a.floor - b.floor;

          return a.name.localeCompare(b.name);
        })
    : [];

  return {
    floors,
    validationError,
    isFilterComplete,
    availableRooms,
  };
}
