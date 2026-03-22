import { queryOptions } from '@tanstack/react-query';
import { fetchReservations, fetchMyReservations } from 'remotes/reservation';
import type { FetchReservationsParams } from 'models/reservation.dto';

export const reservationKeys = {
  all: ['reservation'] as const,
  list: (params: FetchReservationsParams) => [...reservationKeys.all, 'list', params] as const,
  myList: () => [...reservationKeys.all, 'myList'] as const,
};

export const reservationQuery = {
  list: (params: FetchReservationsParams) =>
    queryOptions({
      queryKey: reservationKeys.list(params),
      queryFn: () => fetchReservations(params),
      enabled: !!params.date,
    }),
  myList: () =>
    queryOptions({
      queryKey: reservationKeys.myList(),
      queryFn: fetchMyReservations,
    }),
};
