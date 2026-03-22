import { useSearchParams } from 'react-router-dom';
import { formatDate } from 'utils/date';

interface BookingParams {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function useBookingParams(): BookingParams {
  const [searchParams] = useSearchParams();

  return {
    date: searchParams.get('date') || formatDate(new Date()),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: searchParams.get('equipment')?.split(',').filter(Boolean) ?? [],
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  };
}

type BookingParamKey = 'date' | 'startTime' | 'endTime' | 'attendees' | 'equipment' | 'floor';

export function useUpdateBookingParam() {
  const [, setSearchParams] = useSearchParams();

  return (key: BookingParamKey, value: string | null) => {
    setSearchParams(
      prev => {
        if (value == null) prev.delete(key);
        else prev.set(key, value);
        return prev;
      },
      { replace: true }
    );
  };
}
