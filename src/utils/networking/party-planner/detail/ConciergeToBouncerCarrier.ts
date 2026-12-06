import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableCohortLocatorSchema } from '../shared/MergeableCohortLocatorSchema';
import { MergeableVenueIdSchema } from '../shared/MergeableVenueIdSchema';
import { RelayCarrierSchema } from '../shared/RelayCarrier';

export enum ConciergeToBouncerCarrierKind {
  /** Please start the party */
  Proclamation = 'Proclamation',
  /** The party is over */
  Adjournment = 'Adjournment',

  /** Please remove this cohort from the party */
  Dismissal = 'Dismissal',
}

export const ProclamationSchema = buildCarrierSchema({
  kind: ConciergeToBouncerCarrierKind.Proclamation,
  metadata: EmptyObjectSchema,
  data: MergeableVenueIdSchema,
});
export type Proclamation = z.infer<typeof ProclamationSchema>;

export const AdjournmentSchema = buildCarrierSchema({
  kind: ConciergeToBouncerCarrierKind.Adjournment,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type Adjournment = z.infer<typeof AdjournmentSchema>;

export const DismissalSchema = buildCarrierSchema({
  kind: ConciergeToBouncerCarrierKind.Dismissal,
  metadata: EmptyObjectSchema,
  data: MergeableCohortLocatorSchema,
});
export type Dismissal = z.infer<typeof DismissalSchema>;

export const ConciergeToBouncerCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [ProclamationSchema, AdjournmentSchema, DismissalSchema, RelayCarrierSchema],
);
export type ConciergeToBouncerCarrier = z.infer<
  typeof ConciergeToBouncerCarrierSchema
>;
