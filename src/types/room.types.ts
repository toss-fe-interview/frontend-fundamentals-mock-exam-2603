/** GET /api/rooms 응답 항목 */
export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};
