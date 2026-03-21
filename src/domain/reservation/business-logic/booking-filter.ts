import type { Reservation, Room } from '../model';

export type BookingFilter = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
};

type ValidateResult =
  | { valid: null } // 아직 입력값 없음, 검증 시작 최소 조건 못 맞춤
  | { valid: true }
  | { valid: false; message: string };

const checkRequiredFields = (filters: BookingFilter): ValidateResult => {
  const { startTime, endTime, attendees } = filters;
  if (!startTime || !endTime) return { valid: null };

  if (endTime <= startTime) {
    return { valid: false, message: '종료 시간은 시작 시간보다 늦어야 합니다.' };
  } else if (attendees < 1) {
    return { valid: false, message: '참석 인원은 1명 이상이어야 합니다.' };
  }
  return { valid: true };
};

const getAvailableFloors = (rooms: Room[]): number[] => {
  return [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b);
};

const getAvailableRooms = (filters: BookingFilter, rooms: Room[], reservations: Reservation[]): Room[] => {
  return rooms
    .filter(room => {
      if (room.capacity < filters.attendees) return false;
      if (!filters.equipment.every(key => room.equipmentList.some(eq => eq.key === key))) return false;
      if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;
      const hasConflict = reservations.some(
        r => r.roomId === room.id && r.date === filters.date && r.start < filters.endTime && r.end > filters.startTime
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor; // getAvailableFloors에서 이미 정렬됨
      return a.name.localeCompare(b.name);
    });
};

export const bookingFilterLogics = {
  checkRequiredFields,
  getAvailableFloors,
  getAvailableRooms,
};
