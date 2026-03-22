/** GET /api/reservations, /api/my-reservations 응답 항목 */
export type Reservation = {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
};
