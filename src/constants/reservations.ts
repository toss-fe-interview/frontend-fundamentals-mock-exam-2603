export const TIMELINE = {
  startHour: 9,
  endHour: 20,
  slotIntervalMinute: 30,
} as const;

export const HOUR_LABELS = Array.from({ length: TIMELINE.endHour - TIMELINE.startHour + 1 }, (_, i) =>
  String(TIMELINE.startHour + i).padStart(2, '0')
);

export const TOTAL_MINUTES = (TIMELINE.endHour - TIMELINE.startHour) * 60;
export const TOTAL_SLOTS = TOTAL_MINUTES / TIMELINE.slotIntervalMinute;

export const EQUIPMENT_KEYS = ['tv', 'whiteboard', 'video', 'speaker'] as const;
export const EQUIPMENT_LABEL: Record<(typeof EQUIPMENT_KEYS)[number], string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};
