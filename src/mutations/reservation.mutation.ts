import { mutationOptions } from '@tanstack/react-query';
import { queryClient } from 'lib/queryClient';
import { postReservation, deleteReservation } from 'remotes/reservation';
import { reservationKeys } from 'queries/reservation.query';

export const reservationMutation = {
  create: () =>
    mutationOptions({
      mutationFn: postReservation,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: reservationKeys.all });
      },
    }),
  cancel: () =>
    mutationOptions({
      mutationFn: deleteReservation,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: reservationKeys.all });
      },
    }),
};
