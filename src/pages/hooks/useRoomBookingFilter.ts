import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface RoomBookingFilter {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function useRoomBookingFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState<RoomBookingFilter>({
    date: searchParams.get('date') || formatDate(new Date()),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : [],
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  });

  // URL 쿼리 파라미터 동기화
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

  const updateFilter = (updates: Partial<RoomBookingFilter>, resetSelection?: () => void) => {
    setFilter(prev => ({ ...prev, ...updates }));
    if (resetSelection) resetSelection();
  };

  return { filter, updateFilter };
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
