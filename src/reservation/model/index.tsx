import { useQuery } from '@tanstack/react-query';
import { getRooms, getReservations, getMyReservations } from 'pages/remotes';
import { reservationQueryKeys } from './queryKeys';

export { reservationQueryKeys } from './queryKeys';

export function useRooms() {
  return useQuery(reservationQueryKeys.rooms(), getRooms);
}

export function useReservations(date: string) {
  return useQuery(reservationQueryKeys.reservations(date), () => getReservations(date), {
    enabled: !!date,
  });
}

export function useMyReservations() {
  return useQuery(reservationQueryKeys.myReservations(), getMyReservations);
}
