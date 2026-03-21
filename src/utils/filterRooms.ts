interface Room {
  id: string;
  capacity: number;
  equipment: string[];
  floor: number;
  name: string;
}

interface Reservation {
  roomId: string;
  date: string;
  start: string;
  end: string;
}

export function getAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  filter: {
    date: string;
    startTime: string;
    endTime: string;
    attendees: number;
    equipment: string[];
    preferredFloor: number | null;
  }
) {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = filter;
  const hasTimeInputs = startTime !== '' && endTime !== '';
  let validationError: string | null = null;
  
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  const isFilterComplete = hasTimeInputs && !validationError;

  if (!isFilterComplete) {
    return { availableRooms: [], validationError, isFilterComplete: false };
  }

  const availableRooms = rooms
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

  return { availableRooms, validationError, isFilterComplete };
}
