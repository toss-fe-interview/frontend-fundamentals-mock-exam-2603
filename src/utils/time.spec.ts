import { describe, test, expect } from 'vitest';
import { formatHourMinute, generateHourSlots, generateTimeSlots, parseHour, parseMinute, timeToMinutes } from './time';

describe('formatHourMinute', () => {
  test('시와 분을 HH:MM 형식으로 포맷한다', () => {
    expect(formatHourMinute(9, 0)).toBe('09:00');
    expect(formatHourMinute(14, 30)).toBe('14:30');
    expect(formatHourMinute(20, 0)).toBe('20:00');
  });
});

describe('generateHourSlots', () => {
  test('마지막 시간이 아니면 정각과 30분 슬롯을 생성한다', () => {
    expect(generateHourSlots(9, false)).toEqual(['09:00', '09:30']);
  });

  test('마지막 시간이면 정각 슬롯만 생성한다', () => {
    expect(generateHourSlots(20, true)).toEqual(['20:00']);
  });
});

describe('generateTimeSlots', () => {
  test('시작~종료 시간의 30분 간격 슬롯을 생성한다', () => {
    const slots = generateTimeSlots(9, 10);
    expect(slots).toEqual(['09:00', '09:30', '10:00']);
  });

  test('마지막 시간에는 :30 슬롯을 생성하지 않는다', () => {
    const slots = generateTimeSlots(9, 10);
    expect(slots).not.toContain('10:30');
  });

  test('9시~20시 슬롯을 올바르게 생성한다', () => {
    const slots = generateTimeSlots(9, 20);
    expect(slots[0]).toBe('09:00');
    expect(slots[slots.length - 1]).toBe('20:00');
    expect(slots.length).toBe(23);
  });
});

describe('parseHour', () => {
  test('시간 문자열에서 시를 추출한다', () => {
    expect(parseHour('09:00')).toBe(9);
    expect(parseHour('14:30')).toBe(14);
    expect(parseHour('20:00')).toBe(20);
  });
});

describe('parseMinute', () => {
  test('시간 문자열에서 분을 추출한다', () => {
    expect(parseMinute('09:00')).toBe(0);
    expect(parseMinute('14:30')).toBe(30);
  });
});

describe('timeToMinutes', () => {
  test('baseHour 기준으로 분 단위 오프셋을 계산한다', () => {
    expect(timeToMinutes('09:00', 9)).toBe(0);
    expect(timeToMinutes('09:30', 9)).toBe(30);
    expect(timeToMinutes('10:00', 9)).toBe(60);
    expect(timeToMinutes('11:30', 9)).toBe(150);
  });

  test('다른 baseHour로도 계산한다', () => {
    expect(timeToMinutes('10:00', 10)).toBe(0);
    expect(timeToMinutes('12:30', 10)).toBe(150);
  });
});
