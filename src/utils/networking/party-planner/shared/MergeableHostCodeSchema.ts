import { z } from 'zod';

export const MergeableHostCodeSchema = z.strictObject({ hostCode: z.string() });
export type MergeableHostCode = z.infer<typeof MergeableHostCodeSchema>;
