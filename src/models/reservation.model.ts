import { z } from 'zod';
import { EquipmentSchema } from './equipment.model';

// Schema
export const ReservationSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  attendees: z.number(),
  equipment: z.array(EquipmentSchema),
});
export type Reservation = z.infer<typeof ReservationSchema>;
export const ReservationArraySchema = z.array(ReservationSchema);

// Pure comparison functions
export function isSameRoom(reservation: Reservation, roomId: string): boolean {
  return reservation.roomId === roomId;
}

export function isSameDate(reservation: Reservation, date: string): boolean {
  return reservation.date === date;
}

export function isTimeOverlapping(reservation: Reservation, startTime: string, endTime: string): boolean {
  return reservation.start < endTime && reservation.end > startTime;
}

// Validation (atomic)
export function isEndTimeAfterStartTime(startTime: string, endTime: string): boolean {
  return endTime > startTime;
}

export function isValidAttendees(attendees: number): boolean {
  return attendees >= 1;
}

// Validation (composed)
export function validateTimeRange(startTime: string, endTime: string, attendees: number): string | null {
  if (!isEndTimeAfterStartTime(startTime, endTime)) {
    return '종료 시간은 시작 시간보다 늦어야 합니다.';
  }
  if (!isValidAttendees(attendees)) {
    return '참석 인원은 1명 이상이어야 합니다.';
  }
  return null;
}

// Composed filter
export function hasTimeConflict(
  reservations: Reservation[],
  roomId: string,
  date: string,
  startTime: string,
  endTime: string
): boolean {
  return reservations.some(
    r => isSameRoom(r, roomId) && isSameDate(r, date) && isTimeOverlapping(r, startTime, endTime)
  );
}

// Policy (Business Logic)
export const ReservationPolicy = {
  isTimeRangeValid(startTime: string, endTime: string, attendees: number): { valid: boolean; error: string | null } {
    const error = validateTimeRange(startTime, endTime, attendees);
    return { valid: error == null, error };
  },

  findConflictingReservations(
    reservations: Reservation[],
    roomId: string,
    date: string,
    startTime: string,
    endTime: string
  ): Reservation[] {
    return reservations.filter(
      r => isSameRoom(r, roomId) && isSameDate(r, date) && isTimeOverlapping(r, startTime, endTime)
    );
  },
};
