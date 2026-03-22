import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';

export function useRoomsQuery() {
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);

  return { rooms };
}
