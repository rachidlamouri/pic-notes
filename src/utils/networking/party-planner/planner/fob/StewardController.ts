import type { Unsubscriber } from '../../../../functions/Unsubscriber';

export type ControlSender<TPayloadByControl> = {
  [TControl in keyof TPayloadByControl]: [TPayloadByControl[TControl]] extends [
    void,
  ]
    ? () => void
    : (payload: TPayloadByControl[TControl]) => void;
};

export type ControlReceiver<TPayloadByControl> = {
  [TControl in keyof TPayloadByControl]: (
    listener: (payload: TPayloadByControl[TControl]) => void,
  ) => Unsubscriber;
};
