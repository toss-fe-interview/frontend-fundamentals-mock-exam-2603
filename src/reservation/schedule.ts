export const TIMELINE_START = 9;
export const TIMELINE_END = 20;

export function createTimeSlots(startHour: number, endHour: number) {
  const timeSlots: string[] = [];

  for (let hour = startHour; hour <= endHour; hour++) {
    timeSlots.push(`${String(hour).padStart(2, '0')}:00`);

    if (hour < endHour) {
      timeSlots.push(`${String(hour).padStart(2, '0')}:30`);
    }
  }

  return timeSlots;
}
