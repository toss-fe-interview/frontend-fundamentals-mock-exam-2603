export const TIMELINE_START_HOUR = 9;
export const TIMELINE_END_HOUR = 20;

/**
 * @example
 * getTimeSlots() // ['09:00', '09:30', '10:00', ..., '19:30', '20:00']
 */
export function getTimeSlots(): string[] {
  const slots: string[] = [];

  for (let h = TIMELINE_START_HOUR; h <= TIMELINE_END_HOUR; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);

    if (h < TIMELINE_END_HOUR) {
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }
  }
  return slots;
}
