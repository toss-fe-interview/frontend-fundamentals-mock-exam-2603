import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation } from 'pages/remotes';
import { reservationKeys } from 'hooks/queries/keys';

export const useCreateReservation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReservation,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(reservationKeys.list(variables.date));
      queryClient.invalidateQueries(reservationKeys.my());
    },
  });
};
