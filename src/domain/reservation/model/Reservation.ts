import { Room } from './Room';
import { Equipment } from './Equipment';

export type Reservation = {
  id: string;
  roomId: Room['id'];
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: Equipment[];
};
