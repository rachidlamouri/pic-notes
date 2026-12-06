import { z } from 'zod';

export const MergeableOtherSideSoireeLocatorSchema = z.strictObject({
  otherSideSoireeLocator: z.string(),
});
export type MergeableOtherSideSoireeLocator = z.infer<
  typeof MergeableOtherSideSoireeLocatorSchema
>;
