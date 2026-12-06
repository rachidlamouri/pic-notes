import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableConnectionMetadataSchema } from '../shared/MergeableConnectionMetadataSchema';
import { MergeableVenueIdSchema } from '../shared/MergeableVenueIdSchema';
import { RelayCarrierSchema } from '../shared/RelayCarrier';

export enum ButlerToChaperoneCarrierKind {
  /** We are ready to enter the party */
  Harbinge = 'Harbinge',
  /** We are ready to leave the party */
  Valediction = 'Valediction',
}

export const HarbingeDataSchema = z.object({
  ...MergeableVenueIdSchema.shape,
  ...MergeableConnectionMetadataSchema.shape,
});
export type HarbingeData = z.infer<typeof HarbingeDataSchema>;

export const HarbingeSchema = buildCarrierSchema({
  kind: ButlerToChaperoneCarrierKind.Harbinge,
  metadata: EmptyObjectSchema,
  data: HarbingeDataSchema,
});
export type Harbinge = z.infer<typeof HarbingeSchema>;

export const ValedictionSchema = buildCarrierSchema({
  kind: ButlerToChaperoneCarrierKind.Valediction,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type Valediction = z.infer<typeof ValedictionSchema>;

export const ButlerToChaperoneCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [HarbingeSchema, ValedictionSchema, RelayCarrierSchema],
);
export type ButlerToChaperoneCarrier = z.infer<
  typeof ButlerToChaperoneCarrierSchema
>;
