import { useQuery } from '@tanstack/react-query';
import { getReservations } from 'pages/remotes';

export function useReservationsByDateQuery(date: string) {
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });

  return { reservations };
}
