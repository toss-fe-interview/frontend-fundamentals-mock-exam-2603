import { getReservations, getMyReservations } from 'api/remotes';
import { toReservation } from 'models/mappers';
import { QUERY_KEYS } from './queryKeys';

export const reservationsQueryConfig = (date: string) => ({
  queryKey: QUERY_KEYS.reservations(date),
  queryFn: () => getReservations(date),
  select: (data: Awaited<ReturnType<typeof getReservations>>) => data.map(toReservation),
  enabled: !!date,
});

export const myReservationsQueryConfig = () => ({
  queryKey: QUERY_KEYS.myReservations,
  queryFn: getMyReservations,
  select: (data: Awaited<ReturnType<typeof getMyReservations>>) => data.map(toReservation),
});
