import { queryOptions } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';

export const RoomQueryKeys = {
  all: () => ['rooms'] as const,
  list: () => [...RoomQueryKeys.all(), 'list'] as const,
};

export const useRoomsQueries = {
  list: () =>
    queryOptions({
      queryKey: RoomQueryKeys.list(),
      queryFn: () => getRooms(),
    }),
};
