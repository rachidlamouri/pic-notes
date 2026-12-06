import { z } from 'zod';
import { buildCarrierSchema } from './Carrier';
import { MergeableOtherSideSoireeLocatorSchema } from './MergeableOtherSideSoireeLocatorSchema';
import { SignalCarrierSchema } from './SignalCarrier';

export enum RelayCarrierKind {
  Relay = 'Relay',
}

export const RelayCarrierSchema = buildCarrierSchema({
  kind: RelayCarrierKind.Relay,
  metadata: MergeableOtherSideSoireeLocatorSchema,
  data: SignalCarrierSchema,
});

export type RelayCarrier = z.infer<typeof RelayCarrierSchema>;
