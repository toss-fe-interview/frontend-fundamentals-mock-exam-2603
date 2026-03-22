import { getMyReservations } from 'pages/remotes';
import { Reservation } from 'models/reservation';
import { reservationKeys } from './keys';
import { useSuspenseQuery } from './useSuspenseQuery';

export const useSuspenseMyReservations = () =>
  useSuspenseQuery<Reservation[]>({
    queryKey: reservationKeys.my(),
    queryFn: getMyReservations,
  });
