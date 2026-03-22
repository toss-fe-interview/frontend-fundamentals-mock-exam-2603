import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createReservation } from 'pages/remotes';
import { reservationQueries } from 'pages/reservation/queries';

type CreateReservationInput = Parameters<typeof createReservation>[0];

export function useCreateReservationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateReservationInput) => {
      const result = await createReservation(data);

      if (!result.ok) {
        throw new Error(result.message ?? '예약에 실패했습니다.');
      }

      return result;
    },
    onSuccess: async (_result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: reservationQueries.reservations(variables.date).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: reservationQueries.myReservations().queryKey,
        }),
      ]);
    },
  });
}
