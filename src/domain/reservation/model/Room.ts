import { Equipment } from './equipment';

export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: Equipment[];
};
