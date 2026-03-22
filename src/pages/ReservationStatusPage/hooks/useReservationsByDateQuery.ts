import { useQuery } from '@tanstack/react-query';
import { getReservations } from 'pages/remotes';
import { reservationQueryKeys } from 'shared/queryKeys/reservation';

export function useReservationsByDateQuery(date: string) {
  const { data: reservations = [] } = useQuery(
    reservationQueryKeys.reservationsByDate(date),
    () => getReservations(date),
    {
      enabled: !!date,
    }
  );

  return { reservations };
}
