import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, CreateReservationInput } from 'pages/remotes';

export const useCreateReservationMutation = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation((data: CreateReservationInput) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  return {
    createReservation: (data: CreateReservationInput) => createMutation.mutateAsync(data),
    isPending: createMutation.isPending,
  };
};
