import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableConnectionMetadataSchema } from '../shared/MergeableConnectionMetadataSchema';
import { MergeableHostCodeSchema } from '../shared/MergeableHostCodeSchema';
import { SignalCarrierSchema } from '../shared/SignalCarrier';

export enum FobToButlerCarrierKind {
  /** I would like to enter a soiree */
  Join = 'Join',
  /** I would like to exit a soiree */
  Leave = 'Leave',
}

export const JoinDataSchema = z.object({
  ...MergeableHostCodeSchema.shape,
  ...MergeableConnectionMetadataSchema.shape,
});
export type JoinData = z.infer<typeof JoinDataSchema>;

export const JoinSchema = buildCarrierSchema({
  kind: FobToButlerCarrierKind.Join,
  metadata: EmptyObjectSchema,
  data: JoinDataSchema,
});
export type Join = z.infer<typeof JoinSchema>;

export const LeaveSchema = buildCarrierSchema({
  kind: FobToButlerCarrierKind.Leave,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type Leave = z.infer<typeof LeaveSchema>;

export const FobToButlerCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [JoinSchema, LeaveSchema, SignalCarrierSchema],
);
export type FobToButlerCarrier = z.infer<typeof FobToButlerCarrierSchema>;
