import { mutationOptions } from '@tanstack/react-query';
import { cancelReservation } from 'apis/reservations';

export function cancelReservationMutationOptions() {
  return mutationOptions({
    mutationFn: (id: string) => cancelReservation(id),
  });
}
