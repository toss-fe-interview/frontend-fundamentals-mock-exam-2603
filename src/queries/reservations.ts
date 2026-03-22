import { queryOptions } from '@tanstack/react-query';
import { getReservations, getMyReservations } from 'api/remotes';
import { toReservation } from 'models/mappers';
import { QUERY_KEYS } from './queryKeys';

export const getReservationsQueryOptions = (date: string) =>
  queryOptions({
    queryKey: QUERY_KEYS.reservations(date),
    queryFn: () => getReservations(date),
    select: (data) => data.map(toReservation),
  });

export const getMyReservationsQueryOptions = () =>
  queryOptions({
    queryKey: QUERY_KEYS.myReservations,
    queryFn: getMyReservations,
    select: (data) => data.map(toReservation),
  });
