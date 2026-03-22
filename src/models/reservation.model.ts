import { z } from 'zod';
import { EquipmentSchema } from './equipment.model';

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

export function validateTimeRange(startTime: string, endTime: string, attendees: number): string | null {
  if (endTime <= startTime) {
    return '종료 시간은 시작 시간보다 늦어야 합니다.';
  }
  if (attendees < 1) {
    return '참석 인원은 1명 이상이어야 합니다.';
  }
  return null;
}

export function hasTimeConflict(
  roomId: string,
  reservations: Reservation[],
  date: string,
  startTime: string,
  endTime: string
): boolean {
  return reservations.some(
    r => r.roomId === roomId && r.date === date && r.start < endTime && r.end > startTime
  );
}

export const ReservationPolicy = {
  isTimeRangeValid(startTime: string, endTime: string, attendees: number): { valid: boolean; error: string | null } {
    const error = validateTimeRange(startTime, endTime, attendees);
    return { valid: error == null, error };
  },

  findConflictingReservations(
    roomId: string,
    reservations: Reservation[],
    date: string,
    startTime: string,
    endTime: string
  ): Reservation[] {
    return reservations.filter(
      r => r.roomId === roomId && r.date === date && r.start < endTime && r.end > startTime
    );
  },
};
