import type { Equipment } from './types';

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: Equipment[] = ['tv', 'whiteboard', 'video', 'speaker'];

export const TIMELINE_START = 9;
export const TIMELINE_END = 20;
export const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

export const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = TIMELINE_START; h <= TIMELINE_END; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < TIMELINE_END) {
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }
  }
  return slots;
})();

export const START_TIME_SLOTS = TIME_SLOTS.slice(0, -1);
export const END_TIME_SLOTS = TIME_SLOTS.slice(1);
export const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

export function formatEquipmentList(equipment: Equipment[]): string {
  return equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음';
}

export function hasTimeConflict(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  return start1 < end2 && end1 > start2;
}
