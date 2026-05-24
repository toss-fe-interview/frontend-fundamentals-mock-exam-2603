import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation } from 'apis/reservations';
import { queryKeys } from './query-keys';

export function useCancelReservationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.my() });
    },
  });
}
