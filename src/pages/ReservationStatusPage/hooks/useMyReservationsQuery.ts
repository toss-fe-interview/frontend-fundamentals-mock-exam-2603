import { useQuery } from '@tanstack/react-query';
import { getMyReservations } from 'pages/remotes';

export function useMyReservationsQuery() {
  const { data: myReservationList = [] } = useQuery(['myReservations'], getMyReservations);

  return { myReservationList };
}
