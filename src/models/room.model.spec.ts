import { describe, test, expect } from 'vitest';
import {
  hasEnoughCapacity,
  hasEquipment,
  isOnFloor,
  hasAllEquipment,
  matchesPreferredFloor,
  matchesRoomCriteria,
  orderByFloorAndName,
  RoomPolicy,
  type Room,
} from './room.model';

const roomA: Room = { id: '1', name: '토스홀 A', floor: 3, capacity: 10, equipment: ['tv', 'whiteboard'] };
const roomB: Room = { id: '2', name: '미팅룸 501', floor: 5, capacity: 4, equipment: ['video'] };
const roomC: Room = { id: '3', name: '대회의실', floor: 7, capacity: 20, equipment: ['tv', 'video', 'speaker'] };
const roomD: Room = { id: '4', name: '미팅룸 502', floor: 5, capacity: 6, equipment: [] };

const rooms: Room[] = [roomA, roomB, roomC, roomD];

describe('hasEnoughCapacity', () => {
  test('수용 인원이 충분하면 true를 반환한다', () => {
    expect(hasEnoughCapacity(roomA, 10)).toBe(true);
    expect(hasEnoughCapacity(roomA, 5)).toBe(true);
  });

  test('수용 인원을 초과하면 false를 반환한다', () => {
    expect(hasEnoughCapacity(roomB, 5)).toBe(false);
  });
});

describe('hasEquipment', () => {
  test('지정한 장비를 가지고 있으면 true를 반환한다', () => {
    expect(hasEquipment(roomA, 'tv')).toBe(true);
    expect(hasEquipment(roomA, 'whiteboard')).toBe(true);
  });

  test('지정한 장비가 없으면 false를 반환한다', () => {
    expect(hasEquipment(roomA, 'video')).toBe(false);
    expect(hasEquipment(roomD, 'tv')).toBe(false);
  });
});

describe('isOnFloor', () => {
  test('같은 층이면 true를 반환한다', () => {
    expect(isOnFloor(roomA, 3)).toBe(true);
  });

  test('다른 층이면 false를 반환한다', () => {
    expect(isOnFloor(roomA, 5)).toBe(false);
  });
});

describe('hasAllEquipment', () => {
  test('필요 장비를 모두 갖추면 true를 반환한다', () => {
    expect(hasAllEquipment(roomA, ['tv'])).toBe(true);
    expect(hasAllEquipment(roomA, ['tv', 'whiteboard'])).toBe(true);
  });

  test('필요 장비 중 하나라도 없으면 false를 반환한다', () => {
    expect(hasAllEquipment(roomB, ['tv'])).toBe(false);
    expect(hasAllEquipment(roomA, ['tv', 'video'])).toBe(false);
  });

  test('필요 장비가 비어 있으면 true를 반환한다', () => {
    expect(hasAllEquipment(roomD, [])).toBe(true);
  });
});

describe('matchesPreferredFloor', () => {
  test('선호 층이 null이면 항상 true를 반환한다', () => {
    expect(matchesPreferredFloor(roomA, null)).toBe(true);
    expect(matchesPreferredFloor(roomB, null)).toBe(true);
  });

  test('선호 층과 일치하면 true를 반환한다', () => {
    expect(matchesPreferredFloor(roomA, 3)).toBe(true);
  });

  test('선호 층과 다르면 false를 반환한다', () => {
    expect(matchesPreferredFloor(roomA, 5)).toBe(false);
  });
});

describe('matchesRoomCriteria', () => {
  test('모든 조건을 만족하면 true를 반환한다', () => {
    expect(matchesRoomCriteria(roomA, { attendees: 5, equipment: ['tv'], preferredFloor: 3 })).toBe(true);
  });

  test('수용 인원이 부족하면 false를 반환한다', () => {
    expect(matchesRoomCriteria(roomB, { attendees: 10, equipment: [], preferredFloor: null })).toBe(false);
  });

  test('필요 장비가 부족하면 false를 반환한다', () => {
    expect(matchesRoomCriteria(roomA, { attendees: 1, equipment: ['video'], preferredFloor: null })).toBe(false);
  });

  test('선호 층과 다르면 false를 반환한다', () => {
    expect(matchesRoomCriteria(roomA, { attendees: 1, equipment: [], preferredFloor: 5 })).toBe(false);
  });

  test('빈 조건(attendees=1, equipment=[], preferredFloor=null)은 모든 회의실을 통과시킨다', () => {
    const criteria = { attendees: 1, equipment: [], preferredFloor: null };
    expect(matchesRoomCriteria(roomA, criteria)).toBe(true);
    expect(matchesRoomCriteria(roomB, criteria)).toBe(true);
    expect(matchesRoomCriteria(roomC, criteria)).toBe(true);
    expect(matchesRoomCriteria(roomD, criteria)).toBe(true);
  });
});

describe('orderByFloorAndName', () => {
  test('층수가 다르면 낮은 층이 먼저 온다', () => {
    expect(orderByFloorAndName(roomA, roomB)).toBeLessThan(0);
    expect(orderByFloorAndName(roomC, roomA)).toBeGreaterThan(0);
  });

  test('층수가 같으면 이름순으로 정렬한다', () => {
    expect(orderByFloorAndName(roomB, roomD)).toBeLessThan(0);
  });
});

describe('RoomPolicy', () => {
  describe('getRoomName', () => {
    test('roomId로 회의실 이름을 찾는다', () => {
      expect(RoomPolicy.getRoomName(rooms, '1')).toBe('토스홀 A');
    });

    test('존재하지 않는 roomId는 그대로 반환한다', () => {
      expect(RoomPolicy.getRoomName(rooms, 'unknown')).toBe('unknown');
    });
  });

  describe('getFloors', () => {
    test('중복 없이 오름차순으로 층수를 반환한다', () => {
      expect(RoomPolicy.getFloors(rooms)).toEqual([3, 5, 7]);
    });

    test('빈 배열이면 빈 배열을 반환한다', () => {
      expect(RoomPolicy.getFloors([])).toEqual([]);
    });
  });

  describe('findAvailableRooms', () => {
    test('조건을 만족하는 회의실을 층/이름순으로 반환한다', () => {
      const result = RoomPolicy.findAvailableRooms(rooms, {
        attendees: 5,
        equipment: [],
        preferredFloor: null,
      });
      expect(result.map(r => r.id)).toEqual(['1', '4', '3']);
    });

    test('조건을 만족하는 회의실이 없으면 빈 배열을 반환한다', () => {
      const result = RoomPolicy.findAvailableRooms(rooms, {
        attendees: 100,
        equipment: [],
        preferredFloor: null,
      });
      expect(result).toEqual([]);
    });

    test('빈 조건이면 전체 회의실을 층수 → 이름순으로 반환한다', () => {
      const result = RoomPolicy.findAvailableRooms(rooms, {
        attendees: 1,
        equipment: [],
        preferredFloor: null,
      });
      expect(result.map(r => r.floor)).toEqual([3, 5, 5, 7]);
    });
  });
});
