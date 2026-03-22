import { getRooms } from 'api/remotes';
import { toRoom } from 'models/mappers';
import { QUERY_KEYS } from './queryKeys';

export const roomsQueryConfig = () => ({
  queryKey: QUERY_KEYS.rooms,
  queryFn: getRooms,
  select: (data: Awaited<ReturnType<typeof getRooms>>) => data.map(toRoom),
});
