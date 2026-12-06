import { z } from 'zod';
import { EmptyObjectSchema } from '../../../zod/EmptyObjectSchema';
import {
  buildCarrierSchema,
  CARRIER_DISCRIMINATOR_KEY,
} from '../shared/Carrier';
import { MergeableGuestIdSchema } from '../shared/MergeableGuestIdSchema';
import { MergeableHostCodeSchema } from '../shared/MergeableHostCodeSchema';
import { SignalCarrierSchema } from '../shared/SignalCarrier';

export enum FobToConciergeCarrierKind {
  /** I would like to start a soiree */
  StartHosting = 'StartHosting',
  /** I would like to end the soiree */
  StopHosting = 'StopHosting',

  /** I would like to remove this guest from the soiree */
  RemoveGuest = 'RemoveGuest',
}

export const StartHostingSchema = buildCarrierSchema({
  kind: FobToConciergeCarrierKind.StartHosting,
  metadata: EmptyObjectSchema,
  data: MergeableHostCodeSchema,
});
export type StartHosting = z.infer<typeof StartHostingSchema>;

export const StopHostingSchema = buildCarrierSchema({
  kind: FobToConciergeCarrierKind.StopHosting,
  metadata: EmptyObjectSchema,
  data: EmptyObjectSchema,
});
export type StopHosting = z.infer<typeof StopHostingSchema>;

export const RemoveGuestSchema = buildCarrierSchema({
  kind: FobToConciergeCarrierKind.RemoveGuest,
  metadata: EmptyObjectSchema,
  data: MergeableGuestIdSchema,
});
export type RemoveGuest = z.infer<typeof RemoveGuestSchema>;

export const FobToConciergeCarrierSchema = z.discriminatedUnion(
  CARRIER_DISCRIMINATOR_KEY,
  [
    StartHostingSchema,
    StopHostingSchema,
    RemoveGuestSchema,
    SignalCarrierSchema,
  ],
);
export type FobToConciergeCarrier = z.infer<typeof FobToConciergeCarrierSchema>;
