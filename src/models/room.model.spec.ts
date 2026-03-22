import { describe, test, expect } from 'vitest';
import {
  filterByCapacity,
  filterByEquipment,
  filterByFloor,
  orderByFloorAndName,
  RoomPolicy,
  type Room,
} from './room.model';

const roomA: Room = { id: '1', name: '토스홀 A', floor: 3, capacity: 10, equipment: ['tv', 'whiteboard'] };
const roomB: Room = { id: '2', name: '미팅룸 501', floor: 5, capacity: 4, equipment: ['video'] };
const roomC: Room = { id: '3', name: '대회의실', floor: 7, capacity: 20, equipment: ['tv', 'video', 'speaker'] };
const roomD: Room = { id: '4', name: '미팅룸 502', floor: 5, capacity: 6, equipment: [] };

const rooms: Room[] = [roomA, roomB, roomC, roomD];

describe('filterByCapacity', () => {
  test('수용인원 이하인 회의실을 통과시킨다', () => {
    expect(filterByCapacity(roomA, 10)).toBe(true);
    expect(filterByCapacity(roomA, 5)).toBe(true);
  });

  test('수용인원 초과인 회의실을 거부한다', () => {
    expect(filterByCapacity(roomB, 5)).toBe(false);
  });
});

describe('filterByEquipment', () => {
  test('필요 장비를 모두 갖춘 회의실을 통과시킨다', () => {
    expect(filterByEquipment(roomA, ['tv'])).toBe(true);
    expect(filterByEquipment(roomA, ['tv', 'whiteboard'])).toBe(true);
  });

  test('필요 장비가 부족한 회의실을 거부한다', () => {
    expect(filterByEquipment(roomB, ['tv'])).toBe(false);
  });

  test('필요 장비가 없으면 모든 회의실을 통과시킨다', () => {
    expect(filterByEquipment(roomD, [])).toBe(true);
  });
});

describe('filterByFloor', () => {
  test('선호 층과 일치하는 회의실을 통과시킨다', () => {
    expect(filterByFloor(roomA, 3)).toBe(true);
  });

  test('선호 층과 다른 회의실을 거부한다', () => {
    expect(filterByFloor(roomA, 5)).toBe(false);
  });

  test('선호 층이 null이면 모든 회의실을 통과시킨다', () => {
    expect(filterByFloor(roomA, null)).toBe(true);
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

  describe('getAvailableRooms', () => {
    test('필터 조건을 모두 만족하는 회의실만 반환한다', () => {
      const result = RoomPolicy.getAvailableRooms(rooms, [
        room => filterByCapacity(room, 5),
        room => filterByFloor(room, null),
      ]);
      expect(result.map(r => r.id)).toEqual(['1', '4', '3']);
    });

    test('모든 회의실이 거부되면 빈 배열을 반환한다', () => {
      const result = RoomPolicy.getAvailableRooms(rooms, [room => filterByCapacity(room, 100)]);
      expect(result).toEqual([]);
    });

    test('결과를 층수 → 이름순으로 정렬한다', () => {
      const result = RoomPolicy.getAvailableRooms(rooms, []);
      expect(result.map(r => r.floor)).toEqual([3, 5, 5, 7]);
    });
  });
});
