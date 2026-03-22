import { TIMELINE, TOTAL_MINUTES } from 'constants/reservations';

/**
 * Date 객체를 YYYY-MM-DD 형식의 문자열로 변환
 */
export const formatDateISO = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  return `${y}-${m}-${d}`;
};

/**
 * HH:mm 형식의 시간을 기준 시간(TIMELINE_START)으로부터의 누적 분(minute)으로 변환
 */
export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  // 상수를 직접 참조하여 인자 전달의 번거로움을 줄입니다.
  return (h - TIMELINE.startHour) * 60 + m;
};

/**
 * 오늘 날짜를 YYYY-MM-DD 형식으로 반환
 */
export const getTodayISO = (): string => formatDateISO(new Date());

/**
 * 시작 시간과 종료 시간 사이의 차이(분)를 계산
 */
export const getDurationMinutes = (start: string, end: string): number => {
  return timeToMinutes(end) - timeToMinutes(start);
};

/**
 * 타임라인 UI 렌더링을 위한 좌표/너비 퍼센트 계산
 */
export const getTimelinePosition = (start: string, end: string) => {
  const startMin = timeToMinutes(start);
  const duration = getDurationMinutes(start, end);

  return {
    left: `${(startMin / TOTAL_MINUTES) * 100}%`,
    width: `${(duration / TOTAL_MINUTES) * 100}%`,
  };
};
