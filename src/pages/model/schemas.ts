import { z } from 'zod';

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  floor: z.number(),
  capacity: z.number(),
  equipment: z.array(z.string()),
});

export const ReservationSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  attendees: z.number(),
  equipment: z.array(z.string()),
});

export const CreateReservationResponseSchema = z.object({
  ok: z.boolean(),
  reservation: z.unknown().optional(),
  code: z.string().optional(),
  message: z.string().optional(),
});

export const CancelReservationResponseSchema = z.object({
  ok: z.boolean(),
});
