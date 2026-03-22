import { describe, expect, test } from 'vitest';

import { Reservation, Room } from '_tosslib/server/types';
import {
  buildBookingSearchParams,
  createDefaultBookingFilter,
  getAvailableRooms,
  hasReservationConflict,
  parseBookingSearchParams,
  validateBookingFilter,
} from 'pages/reservation/utils';

const rooms: Room[] = [
  { id: 'room-1', name: '토스홀 B', floor: 3, capacity: 6, equipment: ['tv', 'whiteboard'] },
  { id: 'room-2', name: '토스홀 A', floor: 3, capacity: 10, equipment: ['tv', 'whiteboard', 'video'] },
  { id: 'room-3', name: '대회의실', floor: 7, capacity: 20, equipment: ['tv', 'video', 'speaker'] },
];

const reservations: Reservation[] = [
  {
    id: 'reservation-1',
    roomId: 'room-2',
    date: '2026-03-25',
    start: '10:00',
    end: '11:00',
    attendees: 6,
    equipment: ['tv'],
  },
];

describe('reservation utils', () => {
  test('종료 시간이 시작 시간보다 빠르면 검증 에러를 반환한다', () => {
    const filter = createDefaultBookingFilter({
      startTime: '11:00',
      endTime: '10:30',
    });

    expect(validateBookingFilter(filter)).toBe('종료 시간은 시작 시간보다 늦어야 합니다.');
  });

  test('참석 인원이 1 미만이면 검증 에러를 반환한다', () => {
    const filter = createDefaultBookingFilter({ attendees: 0 });

    expect(validateBookingFilter(filter)).toBe('참석 인원은 1명 이상이어야 합니다.');
  });

  test('[start, end) 기준으로 충돌을 판정한다', () => {
    expect(
      hasReservationConflict({
        reservations,
        roomId: 'room-2',
        date: '2026-03-25',
        start: '09:30',
        end: '10:30',
      })
    ).toBe(true);

    expect(
      hasReservationConflict({
        reservations,
        roomId: 'room-2',
        date: '2026-03-25',
        start: '11:00',
        end: '11:30',
      })
    ).toBe(false);
  });

  test('장비, 층, 인원 조건에 맞는 회의실만 정렬해서 반환한다', () => {
    const filter = createDefaultBookingFilter({
      date: '2026-03-25',
      startTime: '10:00',
      endTime: '11:00',
      attendees: 5,
      equipment: ['tv'],
    });

    expect(getAvailableRooms({ rooms, reservations, filter }).map(room => room.name)).toEqual([
      '토스홀 B',
      '대회의실',
    ]);
  });

  test('쿼리 파라미터를 parse/serialize 왕복한다', () => {
    const filter = createDefaultBookingFilter({
      date: '2026-03-30',
      startTime: '13:00',
      endTime: '14:00',
      attendees: 8,
      equipment: ['tv', 'video'],
      preferredFloor: 7,
    });

    const searchParams = buildBookingSearchParams(filter);

    expect(parseBookingSearchParams(searchParams)).toEqual(filter);
  });
});
