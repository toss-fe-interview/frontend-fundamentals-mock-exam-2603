import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from '../utils/date';

export type SearchFilter = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
};

export function useBookingSearchSync() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState<SearchFilter>({
    date: searchParams.get('date') || formatDate(new Date()),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : [],
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  });

  useEffect(() => {
    const params: Record<string, string> = {};
    if (filter.date) params.date = filter.date;
    if (filter.startTime) params.startTime = filter.startTime;
    if (filter.endTime) params.endTime = filter.endTime;
    if (filter.attendees > 1) params.attendees = String(filter.attendees);
    if (filter.equipment.length > 0) params.equipment = filter.equipment.join(',');
    if (filter.preferredFloor !== null) params.floor = String(filter.preferredFloor);
    setSearchParams(params, { replace: true });
  }, [filter, setSearchParams]);

  const updateFilter = (updates: Partial<SearchFilter>) => {
    setFilter(prev => ({ ...prev, ...updates }));
  };

  return { filter, updateFilter };
}
