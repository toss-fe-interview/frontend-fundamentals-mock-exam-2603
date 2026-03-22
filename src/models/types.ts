import { z } from 'zod';

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  floor: z.number(),
  capacity: z.number(),
  equipment: z.array(z.string()),
});

export type Room = z.infer<typeof RoomSchema>;

export const ReservationSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  attendees: z.number(),
  equipment: z.array(z.string()),
});

export type Reservation = z.infer<typeof ReservationSchema>;
