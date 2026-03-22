import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Equipment } from 'pages/remotes';
import { formatDate } from 'pages/utils';

export interface BookingFilter {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

function parseFilter(params: URLSearchParams): BookingFilter {
  return {
    date: params.get('date') || formatDate(new Date()),
    startTime: params.get('startTime') || '',
    endTime: params.get('endTime') || '',
    attendees: Number(params.get('attendees')) || 1,
    equipment: params.get('equipment')
      ? (params.get('equipment')!.split(',').filter(Boolean) as Equipment[])
      : [],
    preferredFloor: params.get('floor') ? Number(params.get('floor')) : null,
  };
}

function toParams(filter: BookingFilter): Record<string, string> {
  const params: Record<string, string> = {};
  if (filter.date) params.date = filter.date;
  if (filter.startTime) params.startTime = filter.startTime;
  if (filter.endTime) params.endTime = filter.endTime;
  if (filter.attendees > 1) params.attendees = String(filter.attendees);
  if (filter.equipment.length > 0) params.equipment = filter.equipment.join(',');
  if (filter.preferredFloor !== null) params.floor = String(filter.preferredFloor);
  return params;
}

export function useBookingFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseFilter(searchParams);

  const updateFilter = useCallback(
    (patch: Partial<BookingFilter>) => {
      const next = { ...parseFilter(searchParams), ...patch };
      setSearchParams(toParams(next), { replace: true });
    },
    [searchParams, setSearchParams]
  );

  return { filter, updateFilter };
}
