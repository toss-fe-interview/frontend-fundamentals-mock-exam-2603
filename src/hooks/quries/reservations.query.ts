import { UseQueryOptions } from '@tanstack/react-query';
import { getReservations, getMyReservations, type Reservation } from '../../apis';
import { queryKeys } from 'constants/queryKeys';

export const reservationsQuery = (date: string): UseQueryOptions<Reservation[]> => ({
  queryKey: queryKeys.reservations(date),
  queryFn: () => getReservations(date),
  enabled: !!date,
});

export const myReservationsQuery: UseQueryOptions<Reservation[]> = {
  queryKey: queryKeys.myReservations,
  queryFn: () => getMyReservations(),
};
