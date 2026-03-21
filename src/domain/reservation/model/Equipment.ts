import { useState } from 'react';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export type Equipment = {
  key: string;
  label: string;
};

export const dtoServerEquipmentToModel = (data: string): Equipment => {
  return {
    key: data,
    label: EQUIPMENT_LABELS[data] ?? `라벨 미정의 (${data})`,
  };
};

// 가설) meta 데이터 api로 내려올 가능성 염두
export const useEquipmentRepository = () => {
  const [equipments] = useState(Object.entries(EQUIPMENT_LABELS).map(([key, label]) => ({ key, label })));
  return { equipments };
};
