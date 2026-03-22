import { Reservation, Room } from 'pages/remotes';

type BookingFilterInput = {
  attendees: number;
  endTime: string;
  startTime: string;
};

type AvailableRoomsInput = {
  attendees: number;
  date: string;
  endTime: string;
  equipment: string[];
  isFilterComplete: boolean;
  preferredFloor: number | null;
  reservations: Reservation[];
  rooms: Room[];
  startTime: string;
};

export function getAvailableFloors(rooms: Room[]) {
  return [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b);
}

export function validateBookingFilters({ attendees, endTime, startTime }: BookingFilterInput) {
  let validationError: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';

  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  return {
    isFilterComplete: hasTimeInputs && !validationError,
    validationError,
  };
}

export function getAvailableRooms({
  attendees,
  date,
  endTime,
  equipment,
  isFilterComplete,
  preferredFloor,
  reservations,
  rooms,
  startTime,
}: AvailableRoomsInput) {
  if (!isFilterComplete) {
    return [];
  }

  return rooms
    .filter(room => {
      if (room.capacity < attendees) return false;
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;

      const hasConflict = reservations.some(
        reservation =>
          reservation.roomId === room.id &&
          reservation.date === date &&
          reservation.start < endTime &&
          reservation.end > startTime
      );

      return !hasConflict;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });
}
