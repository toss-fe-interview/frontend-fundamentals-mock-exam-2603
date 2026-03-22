export const TIME_SLOTS: string[] = (() => {
  const result: string[] = [];

  for (let h = 9; h <= 20; h++) {
    result.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 20) {
      result.push(`${String(h).padStart(2, '0')}:30`);
    }
  }

  return result;
})();
export const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));

export const TIMELINE_START = 9;
export const TIMELINE_END = 20;
export const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;
