import { z } from 'zod';
import { RoomSchema, ReservationSchema } from 'pages/model/schemas';

export type Room = z.infer<typeof RoomSchema>;
export type Reservation = z.infer<typeof ReservationSchema>;
