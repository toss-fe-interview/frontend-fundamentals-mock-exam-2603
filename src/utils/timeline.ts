import { TIMELINE_START_HOUR, TIMELINE_TOTAL_MINUTES } from '@/consts/timeline';

/** "HH:mm" → 타임라인 시작(09:00) 기준 경과 분 */
export function timeToMinutesOnTimeline(time: string): number {
  const parts = time.split(':');
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  return (hour - TIMELINE_START_HOUR) * 60 + minute;
}

/** TIME_SLOTS에서 정각 라벨만 */
export function getHourLabelsFromTimeSlots(timeSlots: readonly string[]): string[] {
  return timeSlots.filter(slot => slot.endsWith(':00'));
}

/** 타임라인 트랙 위 구간 블록의 left%/width% */
export function getTimelineBarPercents(params: { start: string; end: string }): {
  leftPercent: number;
  widthPercent: number;
} {
  const startMinutes = timeToMinutesOnTimeline(params.start);
  const endMinutes = timeToMinutesOnTimeline(params.end);
  const durationMinutes = endMinutes - startMinutes;
  return {
    leftPercent: (startMinutes / TIMELINE_TOTAL_MINUTES) * 100,
    widthPercent: (durationMinutes / TIMELINE_TOTAL_MINUTES) * 100,
  };
}
