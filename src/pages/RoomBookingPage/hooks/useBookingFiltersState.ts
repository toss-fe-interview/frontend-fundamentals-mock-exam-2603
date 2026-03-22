import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getTodayDateString } from 'shared/utils/reservationTime';

type BookingSearchParamsState = {
  attendees: number;
  date: string;
  endTime: string;
  equipment: string[];
  preferredFloor: number | null;
  startTime: string;
};

const buildBookingSearchParams = ({
  attendees,
  date,
  endTime,
  equipment,
  preferredFloor,
  startTime,
}: BookingSearchParamsState) => {
  const params: Record<string, string> = {};

  if (date) params.date = date;
  if (startTime) params.startTime = startTime;
  if (endTime) params.endTime = endTime;
  if (attendees > 1) params.attendees = String(attendees);
  if (equipment.length > 0) params.equipment = equipment.join(',');
  if (preferredFloor !== null) params.floor = String(preferredFloor);

  return params;
};

export const useBookingFiltersState = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDate] = useState(searchParams.get('date') || getTodayDateString());
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<string[]>(
    searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
  );
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );

  useEffect(() => {
    const params = buildBookingSearchParams({
      attendees,
      date,
      endTime,
      equipment,
      preferredFloor,
      startTime,
    });

    setSearchParams(params, { replace: true });
  }, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

  const changeDate = (value: string) => {
    setDate(value);
  };

  const changeStartTime = (value: string) => {
    setStartTime(value);
  };

  const changeEndTime = (value: string) => {
    setEndTime(value);
  };

  const changeAttendees = (value: number) => {
    setAttendees(value);
  };

  const changePreferredFloor = (value: number | null) => {
    setPreferredFloor(value);
  };

  const toggleEquipment = (equipmentName: string) => {
    const nextEquipment = equipment.includes(equipmentName)
      ? equipment.filter(item => item !== equipmentName)
      : [...equipment, equipmentName];

    setEquipment(nextEquipment);
  };

  return {
    attendees,
    changeAttendees,
    changeDate,
    changeEndTime,
    changePreferredFloor,
    changeStartTime,
    date,
    endTime,
    equipment,
    preferredFloor,
    startTime,
    toggleEquipment,
  };
};
