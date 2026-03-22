import { useQuery } from '@tanstack/react-query';
import { getMyReservations } from 'pages/remotes';
import { reservationQueryKeys } from 'shared/queryKeys/reservation';

export function useMyReservationsQuery() {
  const { data: myReservationList = [] } = useQuery(reservationQueryKeys.myReservations, getMyReservations);

  return { myReservationList };
}
