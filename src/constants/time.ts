export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00',
] as const;

export const HOUR_LABELS = [
  '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00',
] as const;

export const TOTAL_MINUTES = 660; // 09:00~20:00 = 11시간 = 660분

export function timeToMinutes(time: string): number {
  const TIMELINE_START = 9;
  const [hours, minutes] = time.split(':').map(Number);
  return (hours - TIMELINE_START) * 60 + minutes;
}
