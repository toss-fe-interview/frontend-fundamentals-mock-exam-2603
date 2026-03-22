import type { RoomDto, ReservationDto } from 'api/types';
import { RoomSchema, ReservationSchema } from './types';
import type { Room, Reservation } from './types';

export function toRoom(dto: RoomDto): Room {
  const result = RoomSchema.safeParse(dto);

  if (!result.success) {
    console.error('[Room] 검증 실패:', result.error);
    return dto as Room;
  }
  return result.data;
}

export function toReservation(dto: ReservationDto): Reservation {
  const result = ReservationSchema.safeParse(dto);

  if (!result.success) {
    console.error('[Reservation] 검증 실패:', result.error);
    return dto as Reservation;
  }
  return result.data;
}
