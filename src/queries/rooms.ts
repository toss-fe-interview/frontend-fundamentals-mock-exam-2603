import { queryOptions } from '@tanstack/react-query';
import { getRooms } from 'api/remotes';
import { toRoom } from 'models/mappers';
import { QUERY_KEYS } from './queryKeys';

export const getRoomsQueryOptions = () =>
  queryOptions({
    queryKey: QUERY_KEYS.rooms,
    queryFn: getRooms,
    select: (data) => data.map(toRoom),
  });
