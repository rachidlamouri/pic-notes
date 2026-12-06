import type { Unsubscriber } from '../../../functions/Unsubscriber';
import { GenericCarrier } from './Carrier';
import type { Listener } from './Listener';
import { Radio, type ChannelId, type PairInput } from './Radio';

type SingleChannelRadioInput = {
  channelId: ChannelId;
};

export class SingleChannelRadio<
  TOutgoingCarrier extends GenericCarrier,
  TIncomingCarrier extends GenericCarrier,
> extends Radio<TOutgoingCarrier, TIncomingCarrier> {
  readonly #channelId: ChannelId;

  constructor({ channelId }: SingleChannelRadioInput) {
    super({ channelIds: [channelId] });
    this.#channelId = channelId;
  }

  listen(
    channelId: ChannelId,
    listener: Listener<TIncomingCarrier>,
  ): Unsubscriber {
    this.#assertIsSameChannelId(channelId);
    const unsubscribe = super.listen(channelId, listener);
    return unsubscribe;
  }

  send(channelId: ChannelId, carrier: TOutgoingCarrier): void {
    this.#assertIsSameChannelId(channelId);
    super.send(channelId, carrier);
  }

  protected pair(input: PairInput<TOutgoingCarrier>): void {
    this.#assertIsSameChannelId(input.channelId);

    if (this.isPaired) {
      throw new Error('A SingleChannelRadio can only be paired once');
    }

    super.pair(input);
  }

  #assertIsSameChannelId(channelId: ChannelId): void {
    if (channelId !== this.#channelId) {
      throw new Error(
        `A SingleChannelRadio received channel id "${channelId}", but its channel id is "${this.#channelId}"`,
      );
    }
  }
}
