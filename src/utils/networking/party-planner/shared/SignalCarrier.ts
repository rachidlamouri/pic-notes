import { z } from 'zod';
import { StandardObjectSchema } from '../../../zod/StandardObjectSchema';
import { buildCarrierSchema } from './Carrier';

export enum SignalCarrierKind {
  Signal = 'Signal',
}

export const SignalCarrierMetadataSchema = z.object({
  signalName: z.string(),
  routeId: z.string(),
});
export type SignalCarrierMetadata = z.infer<typeof SignalCarrierMetadataSchema>;

export const SignalCarrierSchema = buildCarrierSchema({
  kind: SignalCarrierKind.Signal,
  metadata: SignalCarrierMetadataSchema,
  data: StandardObjectSchema,
});
export type SignalCarrier = z.infer<typeof SignalCarrierSchema>;
