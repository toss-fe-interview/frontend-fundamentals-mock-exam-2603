import { Equipment } from './Equipment';

export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: Equipment[];
};
