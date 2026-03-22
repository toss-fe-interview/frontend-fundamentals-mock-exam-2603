import { padTwo } from './format';

export function formatHourMinute(hour: number, minute: number): string {
  return `${padTwo(hour)}:${padTwo(minute)}`;
}

export function generateHourSlots(hour: number, isLastHour: boolean): string[] {
  const onTheHour = formatHourMinute(hour, 0);
  return isLastHour ? [onTheHour] : [onTheHour, formatHourMinute(hour, 30)];
}

export function generateTimeSlots(startHour: number, endHour: number): string[] {
  const slots: string[] = [];
  for (let h = startHour; h <= endHour; h++) {
    slots.push(...generateHourSlots(h, h === endHour));
  }
  return slots;
}

export function parseHour(time: string): number {
  return Number(time.split(':')[0]);
}

export function parseMinute(time: string): number {
  return Number(time.split(':')[1]);
}

export function timeToMinutes(time: string, baseHour: number): number {
  return (parseHour(time) - baseHour) * 60 + parseMinute(time);
}
