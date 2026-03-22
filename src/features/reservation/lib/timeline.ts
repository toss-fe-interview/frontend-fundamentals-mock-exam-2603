export const TIMELINE_START = 9;
export const TIMELINE_END = 20;
export const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

export const TIME_SLOTS = createTimeSlots();
export const HOUR_LABELS = TIME_SLOTS.filter(time => time.endsWith(':00'));

function createTimeSlots() {
  const slots: string[] = [];

  for (let hour = TIMELINE_START; hour <= TIMELINE_END; hour += 1) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);

    if (hour < TIMELINE_END) {
      slots.push(`${String(hour).padStart(2, '0')}:30`);
    }
  }

  return slots;
}

function timeToTimelineMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number);

  return (hours - TIMELINE_START) * 60 + minutes;
}

export function getTimelinePositionPercent(time: string) {
  return (timeToTimelineMinutes(time) / TOTAL_MINUTES) * 100;
}

export function getTimelineWidthPercent(start: string, end: string) {
  return ((timeToTimelineMinutes(end) - timeToTimelineMinutes(start)) / TOTAL_MINUTES) * 100;
}
