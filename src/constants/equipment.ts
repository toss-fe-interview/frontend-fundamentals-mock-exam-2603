import { getKeys } from 'utils/index';
import { Equipment } from 'models/equipment';

export const EQUIPMENT_LABELS = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
} as const satisfies Record<Equipment, string>;

export const ALL_EQUIPMENTS = getKeys(EQUIPMENT_LABELS);
