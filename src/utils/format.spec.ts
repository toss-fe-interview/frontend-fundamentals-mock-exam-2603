import { describe, test, expect } from 'vitest';
import { padTwo, getYear, getMonth, getDay, formatDateToYYYYMMDD } from './format';

describe('padTwo', () => {
  test('한 자리 숫자를 두 자리로 패딩한다', () => {
    expect(padTwo(1)).toBe('01');
    expect(padTwo(9)).toBe('09');
  });

  test('두 자리 이상 숫자는 그대로 반환한다', () => {
    expect(padTwo(10)).toBe('10');
    expect(padTwo(31)).toBe('31');
  });

  test('0을 두 자리로 패딩한다', () => {
    expect(padTwo(0)).toBe('00');
  });
});

describe('getYear', () => {
  test('연도를 숫자로 반환한다', () => {
    expect(getYear(new Date(2026, 0, 1))).toBe(2026);
    expect(getYear(new Date(1999, 11, 31))).toBe(1999);
  });
});

describe('getMonth', () => {
  test('1월은 1을 반환한다', () => {
    expect(getMonth(new Date(2026, 0, 1))).toBe(1);
  });

  test('12월은 12를 반환한다', () => {
    expect(getMonth(new Date(2026, 11, 25))).toBe(12);
  });
});

describe('getDay', () => {
  test('날짜를 숫자로 반환한다', () => {
    expect(getDay(new Date(2026, 2, 1))).toBe(1);
    expect(getDay(new Date(2026, 2, 22))).toBe(22);
  });
});

describe('formatDateToYYYYMMDD', () => {
  test('YYYY-MM-DD 형식으로 반환한다', () => {
    expect(formatDateToYYYYMMDD(new Date(2026, 2, 22))).toBe('2026-03-22');
  });

  test('한 자리 월/일에 0을 패딩한다', () => {
    expect(formatDateToYYYYMMDD(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  test('연말 날짜를 올바르게 포맷한다', () => {
    expect(formatDateToYYYYMMDD(new Date(2025, 11, 31))).toBe('2025-12-31');
  });
});
