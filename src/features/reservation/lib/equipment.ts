import { Equipment } from '../types';

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: Equipment[] = ['tv', 'whiteboard', 'video', 'speaker'];

export function formatEquipmentList(equipment: Equipment[], fallback = '장비 없음') {
  if (equipment.length === 0) {
    return fallback;
  }

  return equipment.map(item => EQUIPMENT_LABELS[item]).join(', ');
}
