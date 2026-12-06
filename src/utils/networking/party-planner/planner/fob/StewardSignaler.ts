import type {
  GenericSignalRoute,
  ReceiverSignalRoute,
  SenderReceiverSignalRoute,
  SenderSignalRoute,
  SignalReceiver,
  SignalSender,
} from '../SignalRoute';

type PlannedSignalSender<
  TSignalRoute extends GenericSignalRoute,
  TSenderRole extends string,
> = {
  [TReceiverRole in SenderSignalRoute<
    TSignalRoute,
    TSenderRole
  >['receiverRole']]: {
    [TTheSignalRoute in SenderReceiverSignalRoute<
      TSignalRoute,
      TSenderRole,
      TReceiverRole
    > as TTheSignalRoute['signalName']]: SignalSender<TTheSignalRoute>;
  };
};

type PlannedSignalReceiver<
  TSignalRoute extends GenericSignalRoute,
  TReceiverRole extends string,
> = {
  [TSenderRole in ReceiverSignalRoute<
    TSignalRoute,
    TReceiverRole
  >['senderRole']]: {
    [TTheSignalRoute in SenderReceiverSignalRoute<
      TSignalRoute,
      TSenderRole,
      TReceiverRole
    > as TTheSignalRoute['signalName']]: SignalReceiver<TTheSignalRoute>;
  };
};

export type StewardSignaler<
  TSignalRoute extends GenericSignalRoute,
  TRole extends string,
> = {
  send: PlannedSignalSender<TSignalRoute, TRole>;
  on: PlannedSignalReceiver<TSignalRoute, TRole>;
};

export type GenericStewardSignaler = StewardSignaler<
  GenericSignalRoute,
  string
>;
