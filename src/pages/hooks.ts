import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRooms, getReservations, getMyReservations, createReservation, cancelReservation } from 'pages/remotes';

export function useRooms() {
  return useQuery(['rooms'], getRooms);
}

export function useReservations(date: string) {
  return useQuery(['reservations', date], () => getReservations(date), { enabled: !!date });
}

export function useMyReservations() {
  return useQuery(['myReservations'], getMyReservations);
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation(createReservation, {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });
}

export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation(cancelReservation, {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });
}
