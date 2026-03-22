import { queryOptions } from '@tanstack/react-query';
import { getReservations, getMyReservations } from 'apis/reservations';

export function reservationsQueryOptions(date: string) {
  return queryOptions({
    queryKey: ['reservations', date] as const,
    queryFn: () => getReservations(date),
    enabled: !!date,
  });
}

export function myReservationsQueryOptions() {
  return queryOptions({
    queryKey: ['myReservations'] as const,
    queryFn: getMyReservations,
  });
}
