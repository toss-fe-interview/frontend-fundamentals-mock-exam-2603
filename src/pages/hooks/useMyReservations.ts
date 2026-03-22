import { useQuery } from '@tanstack/react-query';
import { getMyReservations } from 'pages/remotes';
import type { Reservation } from 'pages/types';

export function useMyReservations() {
  return useQuery<Reservation[]>(['myReservations'], getMyReservations);
}
