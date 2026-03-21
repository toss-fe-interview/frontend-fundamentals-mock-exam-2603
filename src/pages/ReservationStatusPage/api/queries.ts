import { queryOptions } from '@tanstack/react-query';
import { queryKeys, getRooms, getReservations, getMyReservations } from 'pages/remotes';

export const roomsQueryOptions = () => queryOptions({
  queryKey: queryKeys.rooms.all,
  queryFn: getRooms,
});

export const reservationsQueryOptions = (date: string) => queryOptions({
  queryKey: queryKeys.reservations.byDate(date),
  queryFn: () => getReservations(date),
});

export const myReservationsQueryOptions = () => queryOptions({
  queryKey: queryKeys.myReservations.all,
  queryFn: getMyReservations,
});
