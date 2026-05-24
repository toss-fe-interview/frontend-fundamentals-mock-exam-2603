import { z } from 'zod';
import { EquipmentSchema, type Equipment } from './equipment.model';

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  floor: z.number(),
  capacity: z.number(),
  equipment: z.array(EquipmentSchema),
});
export type Room = z.infer<typeof RoomSchema>;
export const RoomArraySchema = z.array(RoomSchema);

export type FilterRoom = (room: Room) => boolean;
export type OrderByRoom = (a: Room, b: Room) => number;

export function hasEnoughCapacity(room: Room, attendees: number): boolean {
  return room.capacity >= attendees;
}

export function hasEquipment(room: Room, equipment: Equipment): boolean {
  return room.equipment.includes(equipment);
}

export function isOnFloor(room: Room, floor: number): boolean {
  return room.floor === floor;
}

export function hasAllEquipment(room: Room, required: Equipment[]): boolean {
  return required.every(eq => hasEquipment(room, eq));
}

export function matchesPreferredFloor(room: Room, preferredFloor: number | null): boolean {
  return preferredFloor == null || isOnFloor(room, preferredFloor);
}

// Composed criteria
export interface RoomCriteria {
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
}

export function matchesRoomCriteria(room: Room, criteria: RoomCriteria): boolean {
  return (
    hasEnoughCapacity(room, criteria.attendees) &&
    hasAllEquipment(room, criteria.equipment) &&
    matchesPreferredFloor(room, criteria.preferredFloor)
  );
}

export function orderByFloorAndName(a: Room, b: Room): number {
  if (a.floor !== b.floor) {
    return a.floor - b.floor;
  }
  return a.name.localeCompare(b.name);
}

export const RoomPolicy = {
  getRoomName(rooms: Room[], roomId: string): string {
    return rooms.find(r => r.id === roomId)?.name ?? roomId;
  },

  getFloors(rooms: Room[]): number[] {
    return [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);
  },

  findAvailableRooms(rooms: Room[], criteria: RoomCriteria): Room[] {
    return rooms.filter(room => matchesRoomCriteria(room, criteria)).sort(orderByFloorAndName);
  },
};
