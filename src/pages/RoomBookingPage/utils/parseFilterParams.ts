import { formatDate } from 'utils/date';
import type { FilterValues } from '../types';

export function parseFilterParams(
  search: string = window.location.search
): FilterValues {
  const params = new URLSearchParams(search);

  return {
    date: params.get('date') || formatDate(new Date()),
    startTime: params.get('startTime') || '',
    endTime: params.get('endTime') || '',
    attendees: Number(params.get('attendees')) || 1,
    equipment:
      params.get('equipment')?.split(',').filter(Boolean) ?? [],
    preferredFloor: params.get('floor')
      ? Number(params.get('floor'))
      : null,
  };
}
