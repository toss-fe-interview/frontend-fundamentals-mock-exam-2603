// TODO: model dto 작업이라 hooks와 차별점을 두고 싶어서 임시 파일

import { Room } from '@/domain/reservation/model';

export const getAvailableFloors = (rooms: Room[]): number[] => {
  return [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b);
};
