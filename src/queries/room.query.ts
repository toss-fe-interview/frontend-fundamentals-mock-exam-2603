import { queryOptions } from '@tanstack/react-query';
import { fetchRooms } from 'remotes/room';

const roomKeys = {
  all: ['room'] as const,
  list: () => [...roomKeys.all, 'list'] as const,
};

export const roomQuery = {
  list: () =>
    queryOptions({
      queryKey: roomKeys.list(),
      queryFn: fetchRooms,
    }),
};
