import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableConnectionMetadataSchema } from '../shared/MergeableConnectionMetadataSchema';
import { MergeableGuestIdSchema } from '../shared/MergeableGuestIdSchema';
import { MergeableReasonSchema } from '../shared/MergeableReasonSchema';
import { SignalCarrierSchema } from '../shared/SignalCarrier';

export enum ConciergeToFobCarrierKind {
  /** The soiree has started */
  HostingStarted = 'HostingStarted',
  /** We could not start the soiree */
  StartHostingFailed = 'StartHostingFailed',
  /** The soiree has ended */
  HostingStopped = 'HostingStopped',

  /** A guest has arrived */
  GuestJoined = 'GuestJoined',
  /** A guest has left */
  GuestLeft = 'GuestLeft',
}

export const HostingStartedSchema = buildCarrierSchema({
  kind: ConciergeToFobCarrierKind.HostingStarted,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type HostingStarted = z.infer<typeof HostingStartedSchema>;

export const StartHostingFailedSchema = buildCarrierSchema({
  kind: ConciergeToFobCarrierKind.StartHostingFailed,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type StartHostingFailed = z.infer<typeof StartHostingFailedSchema>;

export const HostingStoppedSchema = buildCarrierSchema({
  kind: ConciergeToFobCarrierKind.HostingStopped,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type HostingStopped = z.infer<typeof HostingStoppedSchema>;

export const GuestJoinedDataSchema = z.object({
  ...MergeableGuestIdSchema.shape,
  ...MergeableConnectionMetadataSchema.shape,
});
export type GuestJoinedData = z.infer<typeof GuestJoinedDataSchema>;

export const GuestJoinedSchema = buildCarrierSchema({
  kind: ConciergeToFobCarrierKind.GuestJoined,
  metadata: EmptyObjectSchema,
  data: GuestJoinedDataSchema,
});
export type GuestJoined = z.infer<typeof GuestJoinedSchema>;

export const GuestLeftSchema = buildCarrierSchema({
  kind: ConciergeToFobCarrierKind.GuestLeft,
  metadata: EmptyObjectSchema,
  data: MergeableGuestIdSchema,
});
export type GuestLeft = z.infer<typeof GuestLeftSchema>;

export const ConciergeToFobCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [
    HostingStartedSchema,
    StartHostingFailedSchema,
    HostingStoppedSchema,
    GuestJoinedSchema,
    GuestLeftSchema,
    SignalCarrierSchema,
  ],
);
export type ConciergeToFobCarrier = z.infer<typeof ConciergeToFobCarrierSchema>;
