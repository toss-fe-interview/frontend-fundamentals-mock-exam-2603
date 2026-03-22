import { useQuery } from '@tanstack/react-query';
import { getRooms } from 'pages/remotes';
import { roomKeys } from './keys';

export const useRooms = () =>
  useQuery({
    queryKey: roomKeys.all,
    queryFn: getRooms,
  });
