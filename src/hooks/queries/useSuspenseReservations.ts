import { getReservations } from 'pages/remotes';
import { Reservation } from 'models/reservation';
import { reservationKeys } from './keys';
import { useSuspenseQuery } from './useSuspenseQuery';

export const useSuspenseReservations = (date: string) =>
  useSuspenseQuery<Reservation[]>({
    queryKey: reservationKeys.list(date),
    queryFn: () => getReservations(date),
  });
