import { TIMELINE_START_HOUR } from './constants';
import type { Room } from './types';

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayString(): string {
  return formatDate(new Date());
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START_HOUR) * 60 + m;
}

export function getUniqueFloors(rooms: Room[]): number[] {
  return [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);
}

export function validateBooking(params: {
  selectedRoomId: string | null;
  startTime: string;
  endTime: string;
}): string | null {
  if (!params.selectedRoomId) return '회의실을 선택해주세요.';
  if (!params.startTime || !params.endTime) return '시작 시간과 종료 시간을 선택해주세요.';
  return null;
}
