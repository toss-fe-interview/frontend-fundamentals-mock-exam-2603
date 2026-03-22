export interface RoomDto {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
}

export interface ReservationDto {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}

export interface CreateReservationRequestDto {
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}

export interface CreateReservationResponseDto {
  ok: boolean;
  reservation?: unknown;
  code?: string;
  message?: string;
}
