import { Room } from './room';
import { Equipment } from './equipment';

export type Reservation = {
  id: string;
  roomId: Room['id'];
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: Equipment[];
};
