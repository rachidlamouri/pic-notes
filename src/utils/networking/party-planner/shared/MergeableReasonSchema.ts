import { z } from 'zod';

export const MergeableReasonSchema = z.strictObject({ reason: z.string() });
export type MergeableReason = z.infer<typeof MergeableReasonSchema>;
