import { useQuery } from '@tanstack/react-query';
import { getReservations, getRooms } from 'features/reservation/api/reservationApi';

export function useRoomBookingData(date: string) {
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: Boolean(date),
  });

  return {
    rooms,
    reservations,
  };
}
