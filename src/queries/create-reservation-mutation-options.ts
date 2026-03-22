import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation } from 'apis/reservations';

interface UseCreateReservationOptions {
  onSuccess?: () => void;
  onError?: (message: string) => void;
}

export function useCreateReservationMutation(options?: UseCreateReservationOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) =>
      createReservation(data),
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reservations', variables.date] });
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });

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
