import { z } from 'zod';

export const MergeableVenueLocatorSchema = z.strictObject({
  venueLocator: z.string(),
});
export type MergeableVenueLocator = z.infer<typeof MergeableVenueLocatorSchema>;
