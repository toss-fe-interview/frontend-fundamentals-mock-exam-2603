import { Equipment, Reservation, Room } from 'features/reservation/types';

export interface RoomBookingFilters {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

export interface RoomBookingPageState extends RoomBookingFilters {
  selectedRoomId: string | null;
  errorMessage: string | null;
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
