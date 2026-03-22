import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cancelReservation as cancelReservationRequest,
  getMyReservations,
  getReservations,
  getRooms,
} from 'features/reservation/api/reservationApi';

export function useReservationStatusData(date: string) {
  const queryClient = useQueryClient();

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: Boolean(date),
  });
  const { data: myReservations = [] } = useQuery(['myReservations'], getMyReservations);

  const cancelMutation = useMutation((id: string) => cancelReservationRequest(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  return {
    rooms,
    reservations,
    myReservations,
    cancelReservation: cancelMutation.mutateAsync,
  };
}
