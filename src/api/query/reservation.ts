import { queryOptions } from '@tanstack/react-query';
import { getMyReservations, getReservations } from 'pages/remotes';

export const ReservationQueryKeys = {
  all: () => ['reservations'] as const,
  byDate: (date: string) => [...ReservationQueryKeys.all(), 'date', date] as const,
  byMy: () => [...ReservationQueryKeys.all(), 'my']
};

export const useReservationQueries = {
  byDate: (date: string) =>
    queryOptions({
      queryKey: ReservationQueryKeys.byDate(date),
      queryFn: () => getReservations(date),
      enabled: !!date,
    }),
  byMy: () =>
    queryOptions({
      queryKey: ReservationQueryKeys.byMy(),
      queryFn: getMyReservations,
    }),
};
