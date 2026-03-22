import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation } from 'pages/remotes';
import { Reservation } from 'pages/types';

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation((data: Omit<Reservation, 'id'>) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });
}
