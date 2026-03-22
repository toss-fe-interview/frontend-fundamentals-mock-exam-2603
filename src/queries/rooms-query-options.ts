import { queryOptions } from '@tanstack/react-query';
import { getRooms } from 'apis/rooms';

export function roomsQueryOptions() {
  return queryOptions({
    queryKey: ['rooms'] as const,
    queryFn: getRooms,
  });
}
