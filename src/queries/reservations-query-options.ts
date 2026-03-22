import { queryOptions } from '@tanstack/react-query';
import { getReservations, getMyReservations } from 'apis/reservations';
import { queryKeys } from './query-keys';

export function reservationsQueryOptions(date: string) {
  return queryOptions({
    queryKey: queryKeys.reservations.byDate(date),
    queryFn: () => getReservations(date),
    enabled: !!date,
  });
}

export function myReservationsQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.reservations.my(),
    queryFn: getMyReservations,
  });
}
