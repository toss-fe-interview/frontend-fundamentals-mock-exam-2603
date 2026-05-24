import { queryOptions } from '@tanstack/react-query';
import { getRooms } from 'apis/rooms';
import { type FilterRoom, type OrderByRoom, orderByFloorAndName } from 'models/room.model';
import { queryKeys } from './query-keys';

interface RoomsQueryOptionsParams {
  filters?: FilterRoom[];
  orderBy?: OrderByRoom;
  limit?: number;
}

export function roomsQueryOptions(params?: RoomsQueryOptionsParams) {
  return queryOptions({
    queryKey: queryKeys.rooms(),
    queryFn: getRooms,
    select: (data: Awaited<ReturnType<typeof getRooms>>) => {
      const filtered = data.filter(room => params?.filters?.every(f => f(room)) ?? true);
      const sorted = filtered.sort(params?.orderBy ?? orderByFloorAndName);
      return params?.limit != null ? sorted.slice(0, params.limit) : sorted;
    },
  });
}
