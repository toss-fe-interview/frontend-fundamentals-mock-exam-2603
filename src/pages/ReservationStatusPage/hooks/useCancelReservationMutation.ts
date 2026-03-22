import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation } from 'pages/remotes';
import { reservationQueryKeys } from 'shared/queryKeys/reservation';

export function useCancelReservationMutation() {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(reservationQueryKeys.reservations);
      queryClient.invalidateQueries(reservationQueryKeys.myReservations);
    },
  });

  return {
    cancelReservationById: (id: string) => cancelMutation.mutateAsync(id),
  };
}
