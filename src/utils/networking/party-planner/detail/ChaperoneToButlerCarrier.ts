import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableCohortLocatorSchema } from '../shared/MergeableCohortLocatorSchema';
import { MergeableReasonSchema } from '../shared/MergeableReasonSchema';
import { MergeableVenueLocatorSchema } from '../shared/MergeableVenueLocatorSchema';
import { RelayCarrierSchema } from '../shared/RelayCarrier';

export enum ChaperoneToButlerCarrierKind {
  /** The venue has accepted us into the party */
  Admission = 'Admission',
  /** We could not get into the party */
  Rejection = 'Rejection',
  /** We have to leave the party */
  Eviction = 'Eviction',
  /** We chose to leave the party */
  Departure = 'Departure',
}

export const AdmissionDataSchema = z.object({
  ...MergeableVenueLocatorSchema.shape,
  ...MergeableCohortLocatorSchema.shape,
});
export type AdmissionData = z.infer<typeof AdmissionDataSchema>;

export const AdmissionSchema = buildCarrierSchema({
  kind: ChaperoneToButlerCarrierKind.Admission,
  metadata: EmptyObjectSchema,
  data: AdmissionDataSchema,
});
export type Admission = z.infer<typeof AdmissionSchema>;

export const RejectionSchema = buildCarrierSchema({
  kind: ChaperoneToButlerCarrierKind.Rejection,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type Rejection = z.infer<typeof RejectionSchema>;

export const EvictionDataSchema = z.object({
  ...MergeableReasonSchema.shape,
  ...MergeableVenueLocatorSchema.shape,
});
export type EvictionData = z.infer<typeof EvictionDataSchema>;

export const EvictionSchema = buildCarrierSchema({
  kind: ChaperoneToButlerCarrierKind.Eviction,
  metadata: EmptyObjectSchema,
  data: EvictionDataSchema,
});
export type Eviction = z.infer<typeof EvictionSchema>;

export const DepartureSchema = buildCarrierSchema({
  kind: ChaperoneToButlerCarrierKind.Departure,
  metadata: EmptyObjectSchema,
  data: MergeableVenueLocatorSchema,
});
export type Departure = z.infer<typeof DepartureSchema>;

export const ChaperoneToButlerCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [
    AdmissionSchema,
    RejectionSchema,
    EvictionSchema,
    DepartureSchema,
    RelayCarrierSchema,
  ],
);
export type ChaperoneToButlerCarrier = z.infer<
  typeof ChaperoneToButlerCarrierSchema
>;
