const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

const ALL_EQUIPMENT = ['tv', 'whiteboard', 'video', 'speaker'];

const getEquipmentPairs = () => {
  // TODO: server-driven 변경 가능성 높음
  return ALL_EQUIPMENT.map(equipment => ({ key: equipment, label: EQUIPMENT_LABELS[equipment] }));
};

export const equipmentUtils = {
  EQUIPMENT_LABELS,
  getEquipmentPairs,
};
