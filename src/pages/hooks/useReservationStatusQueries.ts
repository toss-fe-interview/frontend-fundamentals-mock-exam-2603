import { useQuery } from '@tanstack/react-query';
import { getRooms, getReservations, getMyReservations } from 'pages/remotes';

export function useReservationStatusQueries(date: string) {
  const roomsQuery = useQuery(['rooms'], getRooms);

  const reservationsQuery = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });

  const myReservationsQuery = useQuery(['myReservations'], getMyReservations);

  return {
    rooms: roomsQuery.data || [],
    reservations: reservationsQuery.data || [],
    myReservations: myReservationsQuery.data || [],
    isLoading: roomsQuery.isLoading || reservationsQuery.isLoading || myReservationsQuery.isLoading,
    isError: roomsQuery.isError || reservationsQuery.isError || myReservationsQuery.isError,
  };
}
