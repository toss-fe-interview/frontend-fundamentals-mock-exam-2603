import { roomApi } from '../api';
import { Equipment } from './equipment';
import { useQuery } from '@tanstack/react-query';

export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: Equipment[];
};

export const useRoomRepository = () => {
  const { data: rooms = [] } = useQuery(['rooms'], roomApi.getRooms);
  return { rooms };
};
