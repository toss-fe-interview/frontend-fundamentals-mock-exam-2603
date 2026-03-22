import { queryOptions } from '@tanstack/react-query';

import { getMyReservations, getReservations, getRooms } from 'pages/remotes';

export const reservationQueries = {
  rooms: () =>
    queryOptions({
      queryKey: ['rooms'] as const,
      queryFn: getRooms,
    }),
  reservations: (date: string) =>
    queryOptions({
      queryKey: ['reservations', date] as const,
      queryFn: () => getReservations(date),
    }),
  myReservations: () =>
    queryOptions({
      queryKey: ['myReservations'] as const,
      queryFn: getMyReservations,
    }),
};
