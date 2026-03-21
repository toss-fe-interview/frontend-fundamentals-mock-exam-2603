import { UseQueryOptions } from '@tanstack/react-query';
import { getRooms, type Room } from '../../apis';
import { queryKeys } from 'constants/queryKeys';

export const roomsQuery: UseQueryOptions<Room[]> = {
  queryKey: queryKeys.rooms,
  queryFn: () => getRooms(),
};
