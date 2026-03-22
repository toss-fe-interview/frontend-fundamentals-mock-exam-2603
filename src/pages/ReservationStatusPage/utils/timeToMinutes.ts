export function timeToMinutes(time: string, startTime: number): number {
  const [h, m] = time.split(':').map(Number);
  return (h - startTime) * 60 + m;
}