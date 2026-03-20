import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRooms, getReservations, getMyReservations, cancelReservation } from 'pages/remotes';

export function useRooms() {
  return useQuery(['rooms'], getRooms);
}

export function useReservationsByDate(date: string) {
  return useQuery(['reservations', date], () => getReservations(date), { enabled: !!date });
}

export function useMyReservations() {
  return useQuery(['myReservations'], getMyReservations);
}

export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });
}
