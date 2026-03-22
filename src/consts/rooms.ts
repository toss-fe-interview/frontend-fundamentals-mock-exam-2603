/** 회의실 장비 키 → 표시 라벨 */
export const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: string[] = ['tv', 'whiteboard', 'video', 'speaker'];

const TIME_SLOT_HOURS: number[] = [];
for (let hour = 9; hour <= 20; hour += 1) TIME_SLOT_HOURS.push(hour);

/** 09:00 ~ 20:30 슬롯 (종료 선택용 마지막 20:30 포함) */
export const TIME_SLOTS: string[] = [];
for (const hour of TIME_SLOT_HOURS) {
  TIME_SLOTS.push(`${String(hour).padStart(2, '0')}:00`);
  if (hour < 20) TIME_SLOTS.push(`${String(hour).padStart(2, '0')}:30`);
}
