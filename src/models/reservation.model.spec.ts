import { describe, test, expect } from 'vitest';
import {
  isSameRoom,
  isSameDate,
  isTimeOverlapping,
  isEndTimeAfterStartTime,
  isValidAttendees,
  validateTimeRange,
  hasTimeConflict,
  ReservationPolicy,
  type Reservation,
} from './reservation.model';

const reservation: Reservation = {
  id: 'r1',
  roomId: 'room-1',
  date: '2026-03-22',
  start: '09:00',
  end: '10:00',
  attendees: 5,
  equipment: ['tv'],
};

const reservations: Reservation[] = [
  reservation,
  { id: 'r2', roomId: 'room-1', date: '2026-03-22', start: '14:00', end: '15:00', attendees: 3, equipment: [] },
  { id: 'r3', roomId: 'room-2', date: '2026-03-22', start: '09:00', end: '10:00', attendees: 4, equipment: [] },
];

describe('isSameRoom', () => {
  test('같은 roomId이면 true를 반환한다', () => {
    expect(isSameRoom(reservation, 'room-1')).toBe(true);
  });

  test('다른 roomId이면 false를 반환한다', () => {
    expect(isSameRoom(reservation, 'room-2')).toBe(false);
  });
});

describe('isSameDate', () => {
  test('같은 날짜이면 true를 반환한다', () => {
    expect(isSameDate(reservation, '2026-03-22')).toBe(true);
  });

  test('다른 날짜이면 false를 반환한다', () => {
    expect(isSameDate(reservation, '2026-03-23')).toBe(false);
  });
});

describe('isTimeOverlapping', () => {
  test('시간이 겹치면 true를 반환한다', () => {
    expect(isTimeOverlapping(reservation, '09:30', '10:30')).toBe(true);
  });

  test('시간이 겹치지 않으면 false를 반환한다', () => {
    expect(isTimeOverlapping(reservation, '10:00', '11:00')).toBe(false);
  });

  test('완전히 포함되는 경우 true를 반환한다', () => {
    expect(isTimeOverlapping(reservation, '08:00', '11:00')).toBe(true);
  });

  test('끝 시간이 시작과 같으면 겹치지 않는다', () => {
    expect(isTimeOverlapping(reservation, '08:00', '09:00')).toBe(false);
  });
});

describe('isEndTimeAfterStartTime', () => {
  test('종료가 시작보다 늦으면 true를 반환한다', () => {
    expect(isEndTimeAfterStartTime('09:00', '10:00')).toBe(true);
  });

  test('종료가 시작보다 빠르면 false를 반환한다', () => {
    expect(isEndTimeAfterStartTime('14:00', '10:00')).toBe(false);
  });

  test('종료와 시작이 같으면 false를 반환한다', () => {
    expect(isEndTimeAfterStartTime('10:00', '10:00')).toBe(false);
  });
});

describe('isValidAttendees', () => {
  test('1명 이상이면 true를 반환한다', () => {
    expect(isValidAttendees(1)).toBe(true);
    expect(isValidAttendees(10)).toBe(true);
  });

  test('0명이면 false를 반환한다', () => {
    expect(isValidAttendees(0)).toBe(false);
  });

  test('음수이면 false를 반환한다', () => {
    expect(isValidAttendees(-1)).toBe(false);
  });
});

describe('validateTimeRange', () => {
  test('유효한 시간 범위는 null을 반환한다', () => {
    expect(validateTimeRange('09:00', '10:00', 5)).toBeNull();
  });

  test('종료 시간이 시작 시간보다 빠르면 에러 메시지를 반환한다', () => {
    expect(validateTimeRange('14:00', '10:00', 5)).toBe('종료 시간은 시작 시간보다 늦어야 합니다.');
  });

  test('시작과 종료가 같으면 에러 메시지를 반환한다', () => {
    expect(validateTimeRange('10:00', '10:00', 5)).toBe('종료 시간은 시작 시간보다 늦어야 합니다.');
  });

  test('참석 인원이 0명이면 에러 메시지를 반환한다', () => {
    expect(validateTimeRange('09:00', '10:00', 0)).toBe('참석 인원은 1명 이상이어야 합니다.');
  });
});

describe('hasTimeConflict', () => {
  test('같은 방, 같은 날짜, 겹치는 시간이면 true를 반환한다', () => {
    expect(hasTimeConflict(reservations, 'room-1', '2026-03-22', '09:30', '10:30')).toBe(true);
  });

  test('같은 방이지만 시간이 겹치지 않으면 false를 반환한다', () => {
    expect(hasTimeConflict(reservations, 'room-1', '2026-03-22', '10:00', '11:00')).toBe(false);
  });

  test('다른 방이면 false를 반환한다', () => {
    expect(hasTimeConflict(reservations, 'room-3', '2026-03-22', '09:00', '10:00')).toBe(false);
  });

  test('다른 날짜이면 false를 반환한다', () => {
    expect(hasTimeConflict(reservations, 'room-1', '2026-03-23', '09:00', '10:00')).toBe(false);
  });
});

describe('ReservationPolicy', () => {
  describe('isTimeRangeValid', () => {
    test('유효하면 valid: true, error: null을 반환한다', () => {
      expect(ReservationPolicy.isTimeRangeValid('09:00', '10:00', 5)).toEqual({ valid: true, error: null });
    });

    test('무효하면 valid: false와 에러 메시지를 반환한다', () => {
      const result = ReservationPolicy.isTimeRangeValid('14:00', '10:00', 5);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('종료 시간은 시작 시간보다 늦어야 합니다.');
    });
  });

  describe('findConflictingReservations', () => {
    test('충돌하는 예약 목록을 반환한다', () => {
      const conflicts = ReservationPolicy.findConflictingReservations(
        reservations,
        'room-1',
        '2026-03-22',
        '09:30',
        '10:30'
      );
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].id).toBe('r1');
    });

    test('충돌이 없으면 빈 배열을 반환한다', () => {
      const conflicts = ReservationPolicy.findConflictingReservations(
        reservations,
        'room-1',
        '2026-03-22',
        '11:00',
        '12:00'
      );
      expect(conflicts).toEqual([]);
    });
  });
});
