import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, cancelReservation } from 'api/remotes';
import { QUERY_KEYS } from './queryKeys';

interface UseCreateReservationOptions {
  onSuccess?: () => void;
  onError?: (message: string) => void;
}

export const useCreateReservationMutation = (options?: UseCreateReservationOptions) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReservation,
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reservations(variables.date) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myReservations });

      if ('ok' in result && result.ok) {
        options?.onSuccess?.();
      } else {
        const errResult = result as { message?: string };
        options?.onError?.(errResult.message ?? '예약에 실패했습니다.');
      }
    },
    onError: () => {
      options?.onError?.('예약에 실패했습니다.');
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
