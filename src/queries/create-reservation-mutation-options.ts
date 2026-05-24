import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, type CreateReservationRequest } from 'apis/reservations';
import { queryKeys } from './query-keys';

interface UseCreateReservationOptions {
  onSuccess?: () => void;
  onError?: (message: string) => void;
}

export function useCreateReservationMutation(options?: UseCreateReservationOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReservationRequest) => createReservation(data),
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.byDate(variables.date) });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.my() });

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
}
