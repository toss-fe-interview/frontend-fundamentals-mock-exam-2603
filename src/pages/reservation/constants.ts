import { Equipment } from '_tosslib/server/types';

export const TIMELINE_START_HOUR = 9;
export const TIMELINE_END_HOUR = 20;
export const SLOT_INTERVAL_MINUTES = 30;

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT = Object.keys(EQUIPMENT_LABELS) as Equipment[];
