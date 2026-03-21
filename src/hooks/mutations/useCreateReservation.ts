import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, type CreateReservationRequest } from '../../apis';
import { queryKeys } from 'constants/queryKeys';

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation((data: CreateReservationRequest) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(queryKeys.reservations(variables.date));
      queryClient.invalidateQueries(queryKeys.myReservations);
    },
  });
}
