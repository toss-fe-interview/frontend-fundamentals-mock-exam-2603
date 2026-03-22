import { useQuery } from '@tanstack/react-query';
import { getReservations } from 'pages/remotes';
import { reservationKeys } from './keys';

export const useReservations = (date: string) =>
  useQuery({
    queryKey: reservationKeys.list(date),
    queryFn: () => getReservations(date),
    enabled: !!date,
  });
