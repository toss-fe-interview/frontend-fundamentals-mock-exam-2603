import type { Room, Reservation } from './types';

interface BookingFilterParams {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export const BookingPolicy = {
  meetsRequirements(room: Room, params: BookingFilterParams): boolean {
    return (
      this.hasEnoughCapacity(room, params.attendees) &&
      this.hasRequiredEquipment(room, params.equipment) &&
      this.matchesPreferredFloor(room, params.preferredFloor)
    );
  },

  hasEnoughCapacity(room: Room, attendees: number): boolean {
    return room.capacity >= attendees;
  },

  hasRequiredEquipment(room: Room, requiredEquipment: string[]): boolean {
    return requiredEquipment.every(eq => room.equipment.includes(eq));
  },

  matchesPreferredFloor(room: Room, preferredFloor: number | null): boolean {
    return preferredFloor === null || room.floor === preferredFloor;
  },

  hasTimeConflict(room: Room, reservations: Reservation[], params: BookingFilterParams): boolean {
    return reservations.some(
      r => r.roomId === room.id && r.date === params.date && r.start < params.endTime && r.end > params.startTime
    );
  },

  isRoomAvailable(room: Room, reservations: Reservation[], params: BookingFilterParams): boolean {
    return this.meetsRequirements(room, params) && !this.hasTimeConflict(room, reservations, params);
  },

  compareRooms(a: Room, b: Room): number {
    if (a.floor !== b.floor) return a.floor - b.floor;
    return a.name.localeCompare(b.name);
  },

  isValidTimeRange(startTime: string, endTime: string): boolean {
    return startTime !== '' && endTime !== '' && endTime > startTime;
  },

  isPastReservation(reservation: Reservation): boolean {
    const now = new Date();
    const endDateTime = new Date(`${reservation.date}T${reservation.end}`);
    return endDateTime < now;
  },

  isFilterComplete(params: BookingFilterParams): boolean {
    const hasTimeInputs = params.startTime !== '' && params.endTime !== '';
    if (!hasTimeInputs) return false;
    return this.isValidTimeRange(params.startTime, params.endTime) && params.attendees >= 1;
  },
};
