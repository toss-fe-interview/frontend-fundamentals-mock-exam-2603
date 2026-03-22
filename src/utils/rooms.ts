import type { Reservation } from '@/types/reservation.types';
import type { Room } from '@/types/room.types';
import { isReservationOverlapped } from '@/utils/reservation';

/** 회의실 목록에서 층 번호 중복 제거 후 오름차순 */
export function getSortedDistinctFloors(rooms: Room[]): number[] {
  return [...new Set(rooms.map(room => room.floor))].sort((floorLeft, floorRight) => floorLeft - floorRight);
}

/** 조건에 맞는 예약 가능 회의실 가져오기 */
export function getAvailableRooms(params: {
  rooms: Room[];
  reservations: Reservation[];
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}): Room[] {
  const { rooms, reservations, date, startTime, endTime, attendees, equipment, preferredFloor } = params;

  return rooms
    .filter(room => {
      if (room.capacity < attendees) return false;
      const hasAllEquipment = equipment.every(requiredKey => room.equipment.includes(requiredKey));
      if (!hasAllEquipment) return false;
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;
      const hasConflict = reservations.some(reservation =>
        isReservationOverlapped({
          reservation,
          roomId: room.id,
          date,
          startTime,
          endTime,
        })
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((left, right) => {
      if (left.floor !== right.floor) return left.floor - right.floor;
      return left.name.localeCompare(right.name);
    });
}
