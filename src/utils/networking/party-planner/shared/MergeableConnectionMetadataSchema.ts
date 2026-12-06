import { z } from 'zod';
import { StandardObjectSchema } from '../../../zod/StandardObjectSchema';

export const MergeableConnectionMetadataSchema = z.strictObject({
  metadata: StandardObjectSchema,
});

export type MergeableConnectionMetadata = z.infer<
  typeof MergeableConnectionMetadataSchema
>;
