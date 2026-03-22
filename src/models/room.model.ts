import { z } from 'zod';
import { EquipmentSchema, type Equipment } from './equipment.model';

export { type Equipment } from './equipment.model';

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

export function filterByCapacity(room: Room, attendees: number) {
  return room.capacity >= attendees;
}

export function filterByEquipment(room: Room, required: string[]) {
  if (required.length === 0) {
    return true;
  }
  return required.every(eq => room.equipment.includes(eq as Equipment));
}

export function filterByFloor(room: Room, preferredFloor: number | null) {
  if (preferredFloor == null) {
    return true;
  }
  return room.floor === preferredFloor;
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

  getAvailableRooms(rooms: Room[], filters: FilterRoom[]): Room[] {
    return rooms
      .filter(room => filters.every(filter => filter(room)))
      .sort(orderByFloorAndName);
  },
};
