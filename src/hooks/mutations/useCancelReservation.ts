import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation } from 'pages/remotes';
import { reservationKeys } from 'hooks/queries/keys';

export const useCancelReservation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelReservation,
    onSuccess: () => {
      queryClient.invalidateQueries(reservationKeys.all);
      queryClient.invalidateQueries(reservationKeys.my());
    },
  });
};
