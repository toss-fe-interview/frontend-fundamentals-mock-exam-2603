import { TIMELINE_START, TOTAL_MINUTES } from 'pages/constants/timeline';

// 시간 문자열(HH:MM)을 TIMELINE_START 기준 분 단위로 변환

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

// 타임라인에서 예약 블록의 left 위치 계산
export function getTimelineStartPosition(startTime: string): number {
  return (timeToMinutes(startTime) / TOTAL_MINUTES) * 100;
}

// 타임라인에서 예약 블록의 width 계산
export function getTimelineWidth(startTime: string, endTime: string): number {
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  const durationMinutes = endMinutes - startMinutes;
  return (durationMinutes / TOTAL_MINUTES) * 100;
}
