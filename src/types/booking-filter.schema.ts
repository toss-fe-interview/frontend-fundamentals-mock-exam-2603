import { z } from 'zod';

export const bookingFilterSchema = z
  .object({
    startTime: z.string().min(1),
    endTime: z.string().min(1),
    attendees: z.number().min(1, '참석 인원은 1명 이상이어야 합니다.'),
  })
  .refine(data => data.endTime > data.startTime, {
    message: '종료 시간은 시작 시간보다 늦어야 합니다.',
  });
