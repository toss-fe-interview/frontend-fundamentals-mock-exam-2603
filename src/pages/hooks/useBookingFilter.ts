import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from 'pages/utils';
import { Room, Reservation } from 'pages/types';

export interface BookingFilterState {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export interface BookingFilterActions {
  setDate: (date: string) => void;
  setStartTime: (time: string) => void;
  setEndTime: (time: string) => void;
  setAttendees: (count: number) => void;
  setEquipment: (eq: string[]) => void;
  setPreferredFloor: (floor: number | null) => void;
}

export function useBookingFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<string[]>(
    searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
  );
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // URL 쿼리 파라미터 동기화
  useEffect(() => {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    if (attendees > 1) params.attendees = String(attendees);
    if (equipment.length > 0) params.equipment = equipment.join(',');
    if (preferredFloor !== null) params.floor = String(preferredFloor);
    setSearchParams(params, { replace: true });
  }, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

  const resetSelection = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  // 입력 검증
  let validationError: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = hasTimeInputs && !validationError;

  const state: BookingFilterState = { date, startTime, endTime, attendees, equipment, preferredFloor };

  const actions: BookingFilterActions = {
    setDate: (v) => { setDate(v); resetSelection(); },
    setStartTime: (v) => { setStartTime(v); resetSelection(); },
    setEndTime: (v) => { setEndTime(v); resetSelection(); },
    setAttendees: (v) => { setAttendees(Math.max(1, v)); resetSelection(); },
    setEquipment: (v) => { setEquipment(v); resetSelection(); },
    setPreferredFloor: (v) => { setPreferredFloor(v); resetSelection(); },
  };

  return {
    state,
    actions,
    selectedRoomId,
    setSelectedRoomId,
    errorMessage,
    setErrorMessage,
    validationError,
    isFilterComplete,
  };
}

export function filterAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  filter: BookingFilterState
): Room[] {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = filter;

  return rooms
    .filter(room => {
      if (room.capacity < attendees) return false;
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;
      const hasConflict = reservations.some(
        r => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
      );
      return !hasConflict;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });
}
