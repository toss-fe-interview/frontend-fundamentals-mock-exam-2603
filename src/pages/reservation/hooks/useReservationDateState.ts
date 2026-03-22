import { useSearchParams } from 'react-router-dom';

import { getTodayDateString } from 'pages/reservation/utils';

interface ReservationDateState {
  selectedDate: string;
  setSelectedDate: (nextDate: string) => void;
}

export function useReservationDateState(): ReservationDateState {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = searchParams.get('date') ?? getTodayDateString();

  const setSelectedDate = (nextDate: string) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('date', nextDate);

    if (nextSearchParams.toString() === searchParams.toString()) {
      return;
    }

    setSearchParams(nextSearchParams, { replace: true });
  };

  return {
    selectedDate,
    setSelectedDate,
  };
}
