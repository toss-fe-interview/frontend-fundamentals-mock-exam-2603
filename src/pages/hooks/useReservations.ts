import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReservations, createReservation, cancelReservation } from 'pages/remotes';
import type { Reservation, CreateReservationRequest, CreateReservationResponse } from 'pages/types';

export function useReservations(date: string) {
  return useQuery<Reservation[]>(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation<CreateReservationResponse, unknown, CreateReservationRequest>(
    (data) => createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );
}

export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });
}
