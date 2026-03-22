import { useCancelReservationMutation } from './useCancelReservationMutation';
import { useMyReservationsQuery } from './useMyReservationsQuery';
import { useReservationsByDateQuery } from './useReservationsByDateQuery';
import { useRoomsQuery } from './useRoomsQuery';

export function useReservationStatusData(date: string) {
  const { rooms } = useRoomsQuery();
  const { reservations } = useReservationsByDateQuery(date);
  const { myReservationList } = useMyReservationsQuery();
  const { cancelReservationById } = useCancelReservationMutation();

  return {
    rooms,
    reservations,
    myReservationList,
    cancelReservationById,
  };
}
