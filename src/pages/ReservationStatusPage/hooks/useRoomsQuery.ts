import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';
import { reservationQueryKeys } from 'shared/queryKeys/reservation';

export function useRoomsQuery() {
  const { data: rooms = [] } = useQuery(reservationQueryKeys.rooms, getRooms);

  return { rooms };
}
