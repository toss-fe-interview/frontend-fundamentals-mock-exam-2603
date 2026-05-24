export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function getYear(date: Date): number {
  return date.getFullYear();
}

export function getMonth(date: Date): number {
  return date.getMonth() + 1;
}

export function getDay(date: Date): number {
  return date.getDate();
}

export function formatDateToYYYYMMDD(date: Date): string {
  return `${getYear(date)}-${padTwo(getMonth(date))}-${padTwo(getDay(date))}`;
}
