import { Equipment } from '_tosslib/server/types';

export const EQUIPMENT_LABELS = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
} as const satisfies Record<Equipment, string>;

export const ALL_EQUIPMENT = Object.keys(EQUIPMENT_LABELS) as Array<keyof typeof EQUIPMENT_LABELS>;
