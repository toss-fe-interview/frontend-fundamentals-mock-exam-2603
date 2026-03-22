export type Equipment = 'tv' | 'whiteboard' | 'video' | 'speaker';

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: Array<Equipment> = ['tv', 'whiteboard', 'video', 'speaker'];

function generateTimeSlots(start: number, end: number): string[] {
  return Array.from({ length: (end - start) * 2 + 1 }, (_, i) => {
    const h = start + Math.floor(i / 2);
    const m = i % 2 === 0 ? '00' : '30';

    return `${String(h).padStart(2, '0')}:${m}`;
  });
}

export const TIME_SLOTS = generateTimeSlots(9, 20);

export const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));
export const TIMELINE_START = 9;
export const TIMELINE_END = 20;
export const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;
