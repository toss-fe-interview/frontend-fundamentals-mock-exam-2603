import { Equipment, Reservation, Room } from 'features/reservation/types';

export interface RoomBookingFilters {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

export type RoomBookingFilterKey = keyof RoomBookingFilters;

export type RoomBookingFilterUpdater<K extends RoomBookingFilterKey> =
  | RoomBookingFilters[K]
  | ((currentValue: RoomBookingFilters[K]) => RoomBookingFilters[K]);

export interface UpdateRoomBookingFilter {
  <K extends RoomBookingFilterKey>(key: K, value: RoomBookingFilterUpdater<K>): void;
}

export interface RoomBookingAvailabilityInput {
  rooms: Room[];
  reservations: Reservation[];
  filters: RoomBookingFilters;
}

export interface SubmitRoomBookingInput {
  filters: RoomBookingFilters;
  selectedRoomId: string | null;
  setSubmissionError: (message: string | null) => void;
  clearSelectedRoom: () => void;
}
