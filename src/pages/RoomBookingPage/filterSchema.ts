import { z } from 'zod';

function formatDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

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
