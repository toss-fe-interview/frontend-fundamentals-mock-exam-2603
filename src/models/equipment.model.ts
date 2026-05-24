import { z } from 'zod';

export const EquipmentSchema = z.enum(['tv', 'whiteboard', 'video', 'speaker']);
export type Equipment = z.infer<typeof EquipmentSchema>;
