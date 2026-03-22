import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, cancelReservation } from 'api/remotes';
import { QUERY_KEYS } from './queryKeys';

export const useCreateReservationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReservation,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reservations(variables.date) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myReservations });
    },
  });
};

export const useCancelReservationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelReservation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myReservations });
    },
  });
};
