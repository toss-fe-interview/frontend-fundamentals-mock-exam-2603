function stringTimeToMinutes(time: string, startH: number): number {
  const [h, m] = time.split(':').map(Number);
  return (h - startH) * 60 + m;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTimeSlots(params: { startH: number; endH: number; onlyHourLabel?: boolean }): string[] {
  const { startH, endH, onlyHourLabel = false } = params;

  const timeSlots: string[] = [];
  for (let h = startH; h < endH; h++) {
    timeSlots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < endH) {
      timeSlots.push(`${String(h).padStart(2, '0')}:30`); // TODO: interval 바뀌면 반복문으로 처리해야함
    }
  }

  if (onlyHourLabel) {
    return timeSlots.filter(t => t.endsWith(':00'));
  } else {
    return timeSlots;
  }
}

export const dateUtils = {
  stringTimeToMinutes,
  formatDate,
  getTimeSlots,
};
