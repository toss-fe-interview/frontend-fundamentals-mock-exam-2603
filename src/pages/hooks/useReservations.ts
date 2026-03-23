import { useQuery } from '@tanstack/react-query';
import { getReservations } from 'pages/remotes';
import { reservationKeys } from 'pages/queryKeys';
import { Reservation } from 'pages/types';

export function useReservations(date: string) {
  const { data: reservations = [] } = useQuery<Reservation[]>(
    reservationKeys.list(date),
    () => getReservations(date),
    { enabled: !!date }
  );
  return { reservations };
}
