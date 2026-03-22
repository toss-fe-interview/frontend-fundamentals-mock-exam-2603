import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation } from 'pages/remotes';
import { queryKeys } from 'pages/queryKeys';
import type { CreateReservationRequest } from 'pages/types';

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation((data: CreateReservationRequest) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(queryKeys.reservations.byDate(variables.date));
      queryClient.invalidateQueries(queryKeys.myReservations);
    },
  });
}
