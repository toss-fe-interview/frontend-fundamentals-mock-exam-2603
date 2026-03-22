import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useBookingParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const date = searchParams.get('date') || formatDate(new Date());
  const startTime = searchParams.get('startTime') || '';
  const endTime = searchParams.get('endTime') || '';
  const attendees = Number(searchParams.get('attendees')) || 1;
  const equipmentRaw = searchParams.get('equipment') || '';
  const equipment = useMemo(
    () => (equipmentRaw ? equipmentRaw.split(',').filter(Boolean) : []),
    [equipmentRaw]
  );
  const preferredFloor = searchParams.get('floor') ? Number(searchParams.get('floor')) : null;

  function setParam(key: string, value: string | number | string[] | null) {
    const next = new URLSearchParams(searchParams);

    if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
      next.delete(key);
    } else if (Array.isArray(value)) {
      next.set(key, value.join(','));
    } else {
      next.set(key, String(value));
    }

    setSearchParams(next, { replace: true });
  }

  const params = { date, startTime, endTime, attendees, equipment, preferredFloor };

  return [params, setParam] as const;
}
