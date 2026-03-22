import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Reservation } from '_tosslib/server/types';
import { cancelReservation } from 'pages/remotes';
import { reservationQueries } from 'pages/reservation/queries';

interface UseCancelReservationMutationOptions {
  visibleDate: string;
}

export function useCancelReservationMutation({
  visibleDate,
}: UseCancelReservationMutationOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reservation: Reservation) => {
      await cancelReservation(reservation.id);
      return reservation;
    },
    onSuccess: async (reservation) => {
      const invalidations = [
        queryClient.invalidateQueries({
          queryKey: reservationQueries.myReservations().queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: reservationQueries.reservations(visibleDate).queryKey,
        }),
      ];

      if (reservation.date !== visibleDate) {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: reservationQueries.reservations(reservation.date).queryKey,
          })
        );
      }

      await Promise.all(invalidations);
    },
    useErrorBoundary: false,
  });
}
