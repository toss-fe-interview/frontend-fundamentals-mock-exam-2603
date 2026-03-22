import { Room } from '../model/types';
import { Equipment } from 'shared/constants/reservation';

interface ReservationSlot {
  roomId: string;
  date: string;
  start: string;
  end: string;
}

interface FilterCriteria {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

export function filterAvailableRooms(rooms: Room[], reservations: ReservationSlot[], criteria: FilterCriteria): Room[] {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = criteria;

  return rooms
    .filter(room => {
      if (room.capacity < attendees) return false;
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;
      const hasConflict = reservations.some(
        r => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });
}
