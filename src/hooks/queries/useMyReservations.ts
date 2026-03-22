import { useQuery } from '@tanstack/react-query';
import { getMyReservations } from 'pages/remotes';
import { reservationKeys } from './keys';

export const useMyReservations = () =>
  useQuery({
    queryKey: reservationKeys.my(),
    queryFn: getMyReservations,
  });
