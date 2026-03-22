import type { Equipment } from './types';

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: Equipment[] = ['tv', 'whiteboard', 'video', 'speaker'];

export const TIMELINE_START_HOUR = 9;
export const TIMELINE_END_HOUR = 20;
export const TOTAL_MINUTES = (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * 60;

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = TIMELINE_START_HOUR; h <= TIMELINE_END_HOUR; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < TIMELINE_END_HOUR) {
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }
  }
  return slots;
}

export const TIME_SLOTS = generateTimeSlots();

export const START_TIME_OPTIONS = TIME_SLOTS.slice(0, -1);
export const END_TIME_OPTIONS = TIME_SLOTS.slice(1);

export const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));
