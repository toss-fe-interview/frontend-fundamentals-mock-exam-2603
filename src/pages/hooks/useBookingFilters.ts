import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Equipment, Room } from 'pages/types';
import { formatDate, hasTimeConflict } from 'pages/constants';
import { useReservations } from './useReservations';

export interface BookingFilters {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

export function useBookingFilters(rooms: Room[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<Equipment[]>(
    (searchParams.get('equipment')?.split(',').filter(Boolean) as Equipment[]) ?? []
  );
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: reservations = [] } = useReservations(date);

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

  const handleSetDate = (v: string) => { setDate(v); resetSelection(); };
  const handleSetStartTime = (v: string) => { setStartTime(v); resetSelection(); };
  const handleSetEndTime = (v: string) => { setEndTime(v); resetSelection(); };
  const handleSetAttendees = (v: number) => { setAttendees(Math.max(1, v)); resetSelection(); };
  const handleToggleEquipment = (eq: Equipment) => {
    setEquipment(prev => prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]);
    resetSelection();
  };
  const handleSetPreferredFloor = (v: number | null) => { setPreferredFloor(v); resetSelection(); };

  const hasTimeInputs = startTime !== '' && endTime !== '';
  let validationError: string | null = null;
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = hasTimeInputs && !validationError;

  const floors = useMemo(
    () => [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b),
    [rooms]
  );

  const availableRooms = useMemo(() => {
    if (!isFilterComplete) return [];

    return rooms
      .filter(room => {
        if (room.capacity < attendees) return false;
        if (!equipment.every(eq => room.equipment.includes(eq))) return false;
        if (preferredFloor !== null && room.floor !== preferredFloor) return false;
        const conflict = reservations.some(
          r => r.roomId === room.id && r.date === date && hasTimeConflict(r.start, r.end, startTime, endTime)
        );
        return !conflict;
      })
      .sort((a, b) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.name.localeCompare(b.name);
      });
  }, [rooms, reservations, date, startTime, endTime, attendees, equipment, preferredFloor, isFilterComplete]);

  return {
    filters: { date, startTime, endTime, attendees, equipment, preferredFloor } as BookingFilters,
    setDate: handleSetDate,
    setStartTime: handleSetStartTime,
    setEndTime: handleSetEndTime,
    setAttendees: handleSetAttendees,
    toggleEquipment: handleToggleEquipment,
    setPreferredFloor: handleSetPreferredFloor,
    validationError,
    isFilterComplete,
    floors,
    selectedRoomId,
    setSelectedRoomId,
    errorMessage,
    setErrorMessage,
    availableRooms,
  };
}
