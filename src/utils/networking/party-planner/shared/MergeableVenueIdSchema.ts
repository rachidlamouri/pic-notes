import { z } from 'zod';

export const MergeableVenueIdSchema = z.strictObject({ venueId: z.string() });
export type MergeableVenueId = z.infer<typeof MergeableVenueIdSchema>;
