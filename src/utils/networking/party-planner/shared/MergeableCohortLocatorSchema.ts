import { z } from 'zod';

export const MergeableCohortLocatorSchema = z.strictObject({
  cohortLocator: z.string(),
});
export type MergeableCohortLocator = z.infer<
  typeof MergeableCohortLocatorSchema
>;
