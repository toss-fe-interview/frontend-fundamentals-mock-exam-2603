import { Equipment, Reservation, Room } from '_tosslib/server/types';

type BookingFilters = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
};

export function getAvailableRooms({
  rooms,
  reservations,
  filters,
}: {
  rooms: Room[];
  reservations: Reservation[];
  filters: BookingFilters;
}) {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = filters;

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
