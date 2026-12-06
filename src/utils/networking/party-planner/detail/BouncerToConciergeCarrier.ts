import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableCohortLocatorSchema } from '../shared/MergeableCohortLocatorSchema';
import { MergeableConnectionMetadataSchema } from '../shared/MergeableConnectionMetadataSchema';
import { MergeableReasonSchema } from '../shared/MergeableReasonSchema';
import { RelayCarrierSchema } from '../shared/RelayCarrier';

export enum BouncerToConciergeCarrierKind {
  /** A cohort has arrived */
  Herald = 'Herald',
  /** A cohort has unarrived */
  Unherald = 'Unherald',

  /** The party has started */
  Commencement = 'Commencement',
  /** We were unable to start the party */
  Rejection = 'Rejection',
  /** The party was forcefully stopped */
  Eviction = 'Eviction',
  /** The party was stopped on purpose */
  Dissolution = 'Dissolution',
}

export const HeraldDataSchema = z.object({
  ...MergeableCohortLocatorSchema.shape,
  ...MergeableConnectionMetadataSchema.shape,
});
export type HeraldData = z.infer<typeof HeraldDataSchema>;

export const HeraldSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Herald,
  metadata: EmptyObjectSchema,
  data: HeraldDataSchema,
});
export type Herald = z.infer<typeof HeraldSchema>;

export const UnheraldSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Unherald,
  metadata: EmptyObjectSchema,
  data: MergeableCohortLocatorSchema,
});
export type Unherald = z.infer<typeof UnheraldSchema>;

export const CommencementSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Commencement,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type Commencement = z.infer<typeof CommencementSchema>;

export const RejectionSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Rejection,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type Rejection = z.infer<typeof RejectionSchema>;

export const EvictionSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Eviction,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type Eviction = z.infer<typeof EvictionSchema>;

export const DissolutionSchema = buildCarrierSchema({
  kind: BouncerToConciergeCarrierKind.Dissolution,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type Dissolution = z.infer<typeof DissolutionSchema>;

export const BouncerToConciergeCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [
    HeraldSchema,
    UnheraldSchema,
    CommencementSchema,
    RejectionSchema,
    EvictionSchema,
    DissolutionSchema,
    RelayCarrierSchema,
  ],
);
export type BouncerToConciergeCarrier = z.infer<
  typeof BouncerToConciergeCarrierSchema
>;
