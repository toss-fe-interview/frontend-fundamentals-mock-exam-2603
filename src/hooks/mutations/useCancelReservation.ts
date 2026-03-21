import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation } from '../../apis';
import { queryKeys } from 'constants/queryKeys';

export function useCancelReservation(date: string) {
  const queryClient = useQueryClient();

  return useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.reservations(date));
      queryClient.invalidateQueries(queryKeys.myReservations);
    },
  });
}
