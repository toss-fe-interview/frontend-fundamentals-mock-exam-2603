import { RESERVATION_PARAMS } from 'constants/queryParams';
import { DATE_REGEX, TIME_30MIN_REGEX } from 'constants/regex';
import { EQUIPMENT_KEYS } from 'constants/reservations';
import { getTodayISO } from 'utils/dates';
import { z } from 'zod';

export type Reservation = {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: Equipment[];
};

export type Equipment = (typeof EQUIPMENT_KEYS)[number];

export type Room = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: Equipment[];
};

export const reservationPayloadSchema = z
  .object({
    roomId: z.string().min(1, '회의실을 선택해주세요.'),
    date: z.string().regex(DATE_REGEX, '날짜 형식이 올바르지 않습니다.'),
    start: z.string().regex(TIME_30MIN_REGEX, '30분 단위로 선택해주세요.'),
    end: z.string().regex(TIME_30MIN_REGEX, '30분 단위로 선택해주세요.'),
    attendees: z.coerce.number().min(1, '1명 이상이어야 합니다.'),
    equipment: z.array(z.enum(EQUIPMENT_KEYS)),
  })
  .refine(data => data.start < data.end, {
    message: '종료 시간은 시작 시간보다 늦어야 합니다.',
    path: ['end'],
  });

export type ReservationPayload = z.infer<typeof reservationPayloadSchema>;

export const reservationFilterSchema = z.object({
  [RESERVATION_PARAMS.dateISO]: z.string().regex(DATE_REGEX).catch(getTodayISO()),
  [RESERVATION_PARAMS.roomId]: z.string().optional().nullable(),
});

export type ReservationFilter = z.infer<typeof reservationFilterSchema>;

export const bookingFormSchema = reservationPayloadSchema.extend({
  preferredFloor: z.coerce.number().optional().nullable(),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
