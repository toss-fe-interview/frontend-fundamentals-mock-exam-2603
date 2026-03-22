import { useQuery } from '@tanstack/react-query';
import { getRooms, getReservations } from 'pages/remotes';

export function useRoomBookingQueries(date: string) {
  const roomsQuery = useQuery(['rooms'], getRooms);
  const reservationsQuery = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });

  return {
    rooms: roomsQuery.data || [],
    reservations: reservationsQuery.data || [],
    isLoading: roomsQuery.isLoading || reservationsQuery.isLoading,
    isError: roomsQuery.isError || reservationsQuery.isError,
  };
}
