import { dateUtils } from '@/domain/reservation';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Reservation, Room } from '@/domain/reservation';

type BookingFilters = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
};

export type ChangeFilterFunction = <K extends keyof BookingFilters>(key: K, value: BookingFilters[K]) => void;

export function useBookingFilterState() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [date, setDate] = useState(searchParams.get('date') || dateUtils.formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const equipmentSP = searchParams.get('equipment') ?? '';
  const [equipment, setEquipment] = useState<BookingFilters['equipment']>(decodeEquipmentListFromSP(equipmentSP));
  const floorSP = searchParams.get('floor') ?? '';
  const [preferredFloor, setPreferredFloor] = useState<number | null>(floorSP ? Number(floorSP) : null);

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

  const onChangeFilter: ChangeFilterFunction = (key, value) => {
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
    onChangeFilter,
  };
}

type BookingFilterState = ReturnType<typeof useBookingFilterState>['filters'];

const decodeEquipmentListFromSP = (raw: string): string[] => raw.split(',').filter(Boolean);
const encodeEquipmentListToSP = (list: string[]): string => list.join(',');

// TODO: model 직접 바라보지 않도록, _view-model과 역할 점검 필요
export const useBookingFilterRead = (filters: BookingFilterState, rooms: Room[], reservations: Reservation[]) => {
  let validateInputError: string | null = null;
  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';
  if (hasTimeInputs) {
    if (filters.endTime <= filters.startTime) {
      validateInputError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (filters.attendees < 1) {
      validateInputError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = hasTimeInputs && !validateInputError;

  const availableRooms = (() => {
    if (!isFilterComplete) return [];
    return rooms
      .filter(room => {
        if (room.capacity < filters.attendees) return false;
        if (!filters.equipment.every(eq => room.equipment.includes(eq))) return false;
        if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;
        const hasConflict = reservations.some(
          r => r.roomId === room.id && r.date === filters.date && r.start < filters.endTime && r.end > filters.startTime
        );
        if (hasConflict) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.floor !== b.floor) return a.floor - b.floor; // TODO: 이미 정렬됨
        return a.name.localeCompare(b.name);
      });
  })();

  return {
    availableRooms,
    validateInputError, // validate 차이: required vs handleBook (optional)
  };
};
