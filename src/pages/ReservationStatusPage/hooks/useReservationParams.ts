import { RESERVATION_PARAMS } from 'constants/queryParams';
import useQueryParams from 'hooks/useQueryParams';
import { useEffect } from 'react';
import { getTodayISO } from 'utils/dates';
import { z } from 'zod';

const reservationSchema = z.object({
  [RESERVATION_PARAMS.dateISO]: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .catch(getTodayISO()),
  [RESERVATION_PARAMS.roomId]: z.string().optional(),
});

const useReservationParams = () => {
  const { params, setParams } = useQueryParams({ schema: reservationSchema });

  // TODO: 확장 대비 객체 등으로 setter
  const updateDateISO = (newDate: string) => {
    setParams({ [RESERVATION_PARAMS.dateISO]: newDate, [RESERVATION_PARAMS.roomId]: null });
  };

  useEffect(() => {
    const hasDateParam = new URLSearchParams(window.location.search).has(RESERVATION_PARAMS.dateISO);

    if (!hasDateParam) {
      setParams({ [RESERVATION_PARAMS.dateISO]: getTodayISO() });
    }
  }, []);

  return { params, updateDateISO };
};

export default useReservationParams;
