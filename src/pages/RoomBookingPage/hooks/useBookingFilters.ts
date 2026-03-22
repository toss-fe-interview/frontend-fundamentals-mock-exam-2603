import { useState } from 'react';
import { Equipment } from '_tosslib/server/types';
import { formatDate } from 'utils/formatDate';

type BookingField = 'date' | 'startTime' | 'endTime' | 'attendees' | 'preferredFloor' | 'equipment';

export function useBookingFilters(searchParams: URLSearchParams) {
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

  const resetSelection = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleFieldChange = (field: BookingField, value: string | number | null | string[]) => {
    switch (field) {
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
      case 'preferredFloor':
        setPreferredFloor(value as number | null);
        break;
      case 'equipment':
        setEquipment(value as Equipment[]);
        break;
      default:
        break;
    }
    resetSelection();
  };

  return {
    date,
    startTime,
    endTime,
    attendees,
    equipment,
    preferredFloor,
    selectedRoomId,
    errorMessage,
    setSelectedRoomId,
    setErrorMessage,
    handleFieldChange,
  };
}
