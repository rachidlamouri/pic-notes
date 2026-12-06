import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableGuestIdSchema } from '../shared/MergeableGuestIdSchema';
import { MergeableReasonSchema } from '../shared/MergeableReasonSchema';
import { SignalCarrierSchema } from '../shared/SignalCarrier';

export enum ButlerToFobCarrierKind {
  /** We entered the soiree */
  Joined = 'Joined',
  /** We could not enter the soiree */
  JoinFailed = 'JoinFailed',
  /** We exited the soiree */
  Left = 'Left',
}

export const JoinedSchema = buildCarrierSchema({
  kind: ButlerToFobCarrierKind.Joined,
  metadata: EmptyObjectSchema,
  data: MergeableGuestIdSchema,
});
export type Joined = z.infer<typeof JoinedSchema>;

export const JoinFailedSchema = buildCarrierSchema({
  kind: ButlerToFobCarrierKind.JoinFailed,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type JoinFailed = z.infer<typeof JoinFailedSchema>;

export const LeftSchema = buildCarrierSchema({
  kind: ButlerToFobCarrierKind.Left,
  metadata: EmptyObjectSchema,
  data: MergeableReasonSchema,
});
export type Left = z.infer<typeof LeftSchema>;

export const ButlerToFobCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [JoinedSchema, JoinFailedSchema, LeftSchema, SignalCarrierSchema],
);
export type ButlerToFobCarrier = z.infer<typeof ButlerToFobCarrierSchema>;
