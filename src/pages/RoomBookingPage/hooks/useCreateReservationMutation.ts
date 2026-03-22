import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, CreateReservationInput } from 'pages/remotes';
import { reservationQueryKeys } from 'shared/queryKeys/reservation';

export const useCreateReservationMutation = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation((data: CreateReservationInput) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(reservationQueryKeys.reservationsByDate(variables.date));
      queryClient.invalidateQueries(reservationQueryKeys.myReservations);
    },
  });

  return {
    createReservation: (data: CreateReservationInput) => createMutation.mutateAsync(data),
    isPending: createMutation.isPending,
  };
};
