import { Room, Reservation } from 'pages/remotes';

export interface RoomBookingFilter {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function filterAvailableRooms(rooms: Room[], reservations: Reservation[], filter: RoomBookingFilter): Room[] {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = filter;

  if (!startTime || !endTime) return [];

  return rooms
    .filter(room => {
      // 수용 인원
      if (room.capacity < attendees) return false;

      // 장비 포함
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;

      // 층 조건
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;

      // 시간 충돌 없음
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

export function getAvailableFloors(rooms: Room[]): number[] {
  return [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);
}
