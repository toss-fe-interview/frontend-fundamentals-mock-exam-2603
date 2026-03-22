import { getRooms } from 'pages/remotes';
import { Room } from 'models/room';
import { roomKeys } from './keys';
import { useSuspenseQuery } from './useSuspenseQuery';

export const useSuspenseRooms = () =>
  useSuspenseQuery<Room[]>({
    queryKey: roomKeys.all,
    queryFn: getRooms,
  });
