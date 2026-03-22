import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from 'features/reservation/lib/date';
import { ALL_EQUIPMENT } from 'features/reservation/lib/equipment';
import { Equipment } from 'features/reservation/types';

function isEquipment(value: string): value is Equipment {
  return ALL_EQUIPMENT.includes(value as Equipment);
}

export function useRoomBookingFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDate] = useState(() => searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTime] = useState(() => searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(() => searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(() => Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<Equipment[]>(() => {
    const equipmentParam = searchParams.get('equipment');

    return equipmentParam ? equipmentParam.split(',').filter(isEquipment) : [];
  });
  const [preferredFloor, setPreferredFloor] = useState<number | null>(() => {
    const floor = searchParams.get('floor');

    return floor ? Number(floor) : null;
  });
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  const resetSelectionAndError = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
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
    selectedRoomId,
    errorMessage,
    setDate: (nextDate: string) => {
      setDate(nextDate);
      resetSelectionAndError();
    },
    setStartTime: (nextStartTime: string) => {
      setStartTime(nextStartTime);
      resetSelectionAndError();
    },
    setEndTime: (nextEndTime: string) => {
      setEndTime(nextEndTime);
      resetSelectionAndError();
    },
    setAttendees: (nextAttendees: number) => {
      setAttendees(nextAttendees);
      resetSelectionAndError();
    },
    toggleEquipment: (targetEquipment: Equipment) => {
      setEquipment(currentEquipment =>
        currentEquipment.includes(targetEquipment)
          ? currentEquipment.filter(equipmentItem => equipmentItem !== targetEquipment)
          : [...currentEquipment, targetEquipment]
      );
      resetSelectionAndError();
    },
    setPreferredFloor: (nextPreferredFloor: number | null) => {
      setPreferredFloor(nextPreferredFloor);
      resetSelectionAndError();
    },
    selectRoom: (roomId: string) => setSelectedRoomId(roomId),
    clearSelectedRoom: () => setSelectedRoomId(null),
    setSubmissionError: setErrorMessage,
  };
}
