import { z } from 'zod';

export const MergeableGuestIdSchema = z.strictObject({ guestId: z.string() });
export type MergeableGuestId = z.infer<typeof MergeableGuestIdSchema>;
