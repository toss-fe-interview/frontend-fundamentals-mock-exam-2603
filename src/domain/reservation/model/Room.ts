import { type RoomResponse, roomApi } from '../api/room';
import { type Equipment, dtoServerEquipmentToModel } from './equipment';
import { useQuery } from '@tanstack/react-query';

export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipmentList: Equipment[];
};

export const useRoomRepository = () => {
  const { data: rooms = [] } = useQuery(['rooms'], {
    queryFn: roomApi.getRooms,
    select: data => data.map(dtoServerRoomToModel),
  });
  return { rooms };
};

const dtoServerRoomToModel = (serverRoom: RoomResponse): Room => {
  return {
    id: serverRoom.id,
    name: serverRoom.name,
    floor: serverRoom.floor,
    capacity: serverRoom.capacity,
    equipmentList: serverRoom.equipment.map(eq => {
      return dtoServerEquipmentToModel(eq);
    }),
  };
};
