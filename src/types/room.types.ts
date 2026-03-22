/** GET /api/rooms 응답 항목 */
export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};

export type AvailableRoom = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};

export type RoomItem = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};
