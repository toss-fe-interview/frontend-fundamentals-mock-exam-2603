import { dateUtils } from '@/domain/reservation';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { BookingFilter } from '@/domain/reservation';

type ChangeFilterFunction = <K extends keyof BookingFilter>(key: K, value: BookingFilter[K]) => void;

export function useBookingFilterState({}: { onChangeFilter: () => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [date, setDate] = useState(searchParams.get('date') || dateUtils.formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const equipmentSP = searchParams.get('equipment') ?? '';
  const [equipment, setEquipment] = useState(decodeEquipmentListFromSP(equipmentSP));
  const floorSP = searchParams.get('floor') ?? '';
  const [preferredFloor, setPreferredFloor] = useState(floorSP ? Number(floorSP) : null);

  // URL 쿼리 파라미터 동기화
  useEffect(() => {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    if (attendees > 1) params.attendees = String(attendees);
    if (equipment.length > 0) params.equipment = encodeEquipmentListToSP(equipment);
    if (preferredFloor !== null) params.floor = String(preferredFloor);
    setSearchParams(params, { replace: true });
  }, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

  const updateFilter: ChangeFilterFunction = (key, value) => {
    switch (key) {
      case 'date':
        setDate(value as string);
        break;
      case 'startTime':
        setStartTime(value as string);
        break;
      case 'endTime':
        setEndTime(value as string);
        break;
      case 'attendees':
        setAttendees(value as number);
        break;
      case 'equipment':
        setEquipment(value as string[]);
        break;
      case 'preferredFloor':
        setPreferredFloor(value as number | null);
        break;
    }
  };

  return {
    filters: {
      date,
      startTime,
      endTime,
      attendees,
      equipment,
      preferredFloor,
    },
    updateFilter,
  };
}

const decodeEquipmentListFromSP = (raw: string): BookingFilter['equipment'] => raw.split(',').filter(Boolean);
const encodeEquipmentListToSP = (list: BookingFilter['equipment']): string => list.join(',');
