import { queryOptions } from '@tanstack/react-query';
import { getRooms } from 'apis/rooms';
import { type FilterRoom, orderByFloorAndName } from 'models/room.model';

interface RoomsQueryOptionsParams {
  filters?: FilterRoom[];
  limit?: number;
}

export function roomsQueryOptions(params?: RoomsQueryOptionsParams) {
  return queryOptions({
    queryKey: ['rooms'] as const,
    queryFn: getRooms,
    select: (data: Awaited<ReturnType<typeof getRooms>>) => {
      const filtered = data.filter(room => params?.filters?.every(f => f(room)) ?? true);
      const sorted = filtered.sort(orderByFloorAndName);
      return params?.limit != null ? sorted.slice(0, params.limit) : sorted;
    },
  });
}
