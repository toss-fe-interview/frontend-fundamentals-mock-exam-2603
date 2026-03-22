import { mutationOptions } from '@tanstack/react-query';
import { createReservation } from 'apis/reservations';

export function createReservationMutationOptions() {
  return mutationOptions({
    mutationFn: (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) =>
      createReservation(data),
  });
}
