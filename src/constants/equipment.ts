import type { Equipment } from 'models/room.dto';

export const ALL_EQUIPMENT: Equipment[] = ['tv', 'whiteboard', 'video', 'speaker'];

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export function formatEquipmentLabels(equipment: Equipment[]): string {
  return equipment.map(item => EQUIPMENT_LABELS[item]).join(', ');
}
