import { z } from 'zod';
import { formatDate } from 'pages/utils';

const equipment = z.enum(['tv', 'whiteboard', 'video', 'speaker']);

export const filterSchema = z.object({
  date: z.string().default(() => formatDate(new Date())),
  startTime: z.string().default(''),
  endTime: z.string().default(''),
  attendees: z.coerce.number().min(1).default(1),
  equipment: z.union([
    z.array(equipment),
    equipment.transform(v => [v]),
  ]).default([]),
  floor: z.preprocess(
    (v) => (v === '' || v === undefined ? null : Number(v)),
    z.number().nullable().default(null),
  ),
});

export type FilterParams = z.infer<typeof filterSchema>;
