import type { z } from 'zod';
import type { Unsubscriber } from '../../../functions/Unsubscriber';
import type { GenericZodSchema } from '../../../zod/GenericZodSchema';
import type { GenericRoute, RouteId } from './Route';
import type {
  GenericSignalDefinition,
  SignalDefinitionRoute,
} from './SignalDefinition';

export type SignalRoute<
  TSenderRole extends string,
  TReceiverRole extends string,
  TSignalName extends string,
  TSignalSchema extends GenericZodSchema,
> = {
  senderRole: TSenderRole;
  receiverRole: TReceiverRole;
  routeId: RouteId<TSenderRole, TReceiverRole>;
  signalName: TSignalName;
  payload: TSignalSchema;
};

export type GenericSignalRoute = SignalRoute<
  string,
  string,
  string,
  GenericZodSchema
>;

export type SignalDefinitionSignalRoute<
  TSignalDefinition extends GenericSignalDefinition,
> = TSignalDefinition extends TSignalDefinition
  ? SignalDefinitionRoute<TSignalDefinition> extends infer TRoute extends
      GenericRoute
    ? TRoute extends TRoute
      ? SignalRoute<
          TRoute['senderRole'],
          TRoute['receiverRole'],
          TSignalDefinition['name'],
          TSignalDefinition['payload']
        >
      : never
    : never
  : never;

export type SenderSignalRoute<
  TSignalRoute extends GenericSignalRoute,
  TSenderRole extends string,
> = Extract<TSignalRoute, { senderRole: TSenderRole }>;

export type ReceiverSignalRoute<
  TSignalRoute extends GenericSignalRoute,
  TReceiverRole extends string,
> = Extract<TSignalRoute, { receiverRole: TReceiverRole }>;

export type SenderReceiverSignalRoute<
  TSignalRoute extends GenericSignalRoute,
  TSenderRole extends string,
  TReceiverRole extends string,
> = Extract<
  TSignalRoute,
  { senderRole: TSenderRole; receiverRole: TReceiverRole }
>;

export type SignalSender<TSignalRoute extends GenericSignalRoute> = (
  payload: z.infer<TSignalRoute['payload']>,
) => void;

export type SignalReceiver<TSignalRoute extends GenericSignalRoute> = (
  listener: (payload: z.infer<TSignalRoute['payload']>) => void,
) => Unsubscriber;

export type GenericSignalSender = SignalSender<GenericSignalRoute>;

export type GenericSignalReceiver = SignalReceiver<GenericSignalRoute>;
