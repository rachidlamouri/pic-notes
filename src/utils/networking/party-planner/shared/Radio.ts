import type { Merge } from 'type-fest';
import { CustomMap } from '../../../custom-collections/CustomMap';
import { CustomSet } from '../../../custom-collections/CustomSet';
import type { Unsubscriber } from '../../../functions/Unsubscriber';
import { GenericCarrier } from './Carrier';
import type { Listener } from './Listener';

enum RadioState {
  Open = 'Open',
  Running = 'Running',
  Closed = 'Closed',
}

type RadioId = number;
export type ChannelId = string;
type ListenerSet<TCarrier extends GenericCarrier> = CustomSet<
  Listener<TCarrier>
>;

type ChannelRadioInput = {
  channelId: ChannelId;
  radioId: RadioId;
};

type AddListenerInput<TCarrier extends GenericCarrier> = Merge<
  ChannelRadioInput,
  { listener: Listener<TCarrier> }
>;

export type PairInput<TCarrier extends GenericCarrier> = Merge<
  ChannelRadioInput,
  { listenerSet: ListenerSet<TCarrier> }
>;

type RadioInput = {
  channelIds: ChannelId[];
};

class ListenerSetByRadio<TCarrier extends GenericCarrier> extends CustomMap<
  RadioId,
  ListenerSet<TCarrier>,
  Listener<TCarrier>
> {
  constructor() {
    super({
      createValue: CustomSet.createSet,
      updateValue: CustomSet.updateSet,
      removeSubvalue: CustomSet.deleteValue,
      flattenValue: (listenerSet) => listenerSet.list(),
    });
  }
}

class ChannelListenerLookup<TCarrier extends GenericCarrier> extends CustomMap<
  ChannelId,
  ListenerSetByRadio<TCarrier>
> {
  constructor() {
    super({
      createValue: () => new ListenerSetByRadio<TCarrier>(),
    });
  }

  addChannelListener({
    channelId,
    radioId,
    listener,
  }: AddListenerInput<TCarrier>): void {
    this.persistentGet(channelId).setSubvalue(radioId, listener);
  }

  removeChannelListener({
    channelId,
    radioId,
    listener,
  }: AddListenerInput<TCarrier>): void {
    this.persistentGet(channelId).deleteSubvalue(radioId, listener);
  }

  ensureChannel({ channelId, radioId }: ChannelRadioInput): void {
    this.persistentGet(channelId).ensureKey(radioId);
  }

  persistentGetChannelListenersForRadio({
    channelId,
    radioId,
  }: ChannelRadioInput): ListenerSet<TCarrier> {
    return this.persistentGet(channelId).persistentGet(radioId);
  }

  setRadioListenerSet({
    channelId,
    radioId,
    listenerSet,
  }: PairInput<TCarrier>): void {
    this.persistentGet(channelId).set(radioId, listenerSet);
  }

  deleteRadioListenerSet({ channelId, radioId }: ChannelRadioInput): void {
    const listenerSetByRadio = this.ephemeralGet(channelId);

    listenerSetByRadio.delete(radioId);

    if (listenerSetByRadio.size === 0) {
      this.delete(channelId);
    }
  }

  getAllChannelListeners(channelId: ChannelId): Listener<TCarrier>[] {
    return this.ephemeralGet(channelId).listSubvalues();
  }
}

type GetPairedChannelsInput = {
  radioId: RadioId;
  guarantee: string;
};

class PairedChannelLookup extends CustomMap<
  RadioId,
  CustomSet<ChannelId>,
  ChannelId
> {
  constructor() {
    super({
      createValue: CustomSet.createSet,
      updateValue: CustomSet.updateSet,
      removeSubvalue: CustomSet.deleteValue,
    });
  }

  addPairedChannel({ radioId, channelId }: ChannelRadioInput): void {
    this.setSubvalue(radioId, channelId);
  }

  deletePairedChannel({ radioId, channelId }: ChannelRadioInput): void {
    this.deleteSubvalue(radioId, channelId);

    if (this.ephemeralGet(radioId).size === 0) {
      this.delete(radioId);
    }
  }

  getPairedChannels({
    radioId,
    guarantee,
  }: GetPairedChannelsInput): ChannelId[] {
    const channelIdSet = this.assertGet(radioId, guarantee);
    return channelIdSet.list();
  }
}

export class Radio<
  TOutgoingCarrier extends GenericCarrier,
  TIncomingCarrier extends GenericCarrier,
> {
  static #nextRadioId = 0;

  readonly #id: RadioId;
  #incoming = new ChannelListenerLookup<TIncomingCarrier>();
  #outgoing = new ChannelListenerLookup<TOutgoingCarrier>();
  #pairedChannels = new PairedChannelLookup();
  #state = RadioState.Open;

  constructor({ channelIds }: RadioInput) {
    this.#id = Radio.#nextRadioId;
    Radio.#nextRadioId += 1;

    channelIds.forEach((channelId) => {
      this.#incoming.ensureChannel({
        channelId,
        radioId: this.#id,
      });
    });
  }

  get isPaired(): boolean {
    return this.#state === RadioState.Running;
  }

  get canPair(): boolean {
    return this.#state !== RadioState.Closed;
  }

  isPairedTo<TOtherRadio extends AnyRadio>(otherRadio: TOtherRadio): boolean {
    return this.#pairedChannels.has(otherRadio.#id);
  }

  static pair<
    TRadioAToRadioBCarrier extends GenericCarrier,
    TRadioBToRadioACarrier extends GenericCarrier,
  >(
    radioA: Radio<TRadioAToRadioBCarrier, TRadioBToRadioACarrier>,
    radioB: Radio<TRadioBToRadioACarrier, TRadioAToRadioBCarrier>,
    channelId: ChannelId,
  ): void {
    if (!radioA.canPair || !radioB.canPair) {
      throw new Error('Radio.pair cannot pair a radio that has been closed');
    }

    const listenerSetA = radioA.#incoming.persistentGetChannelListenersForRadio(
      {
        channelId,
        radioId: radioA.#id,
      },
    );
    const listenerSetB = radioB.#incoming.persistentGetChannelListenersForRadio(
      {
        channelId,
        radioId: radioB.#id,
      },
    );

    radioA.pair({
      channelId,
      radioId: radioB.#id,
      listenerSet: listenerSetB,
    });
    radioB.pair({
      channelId,
      radioId: radioA.#id,
      listenerSet: listenerSetA,
    });
  }

  static unpair<
    TRadioAToRadioBCarrier extends GenericCarrier,
    TRadioBToRadioACarrier extends GenericCarrier,
  >(
    radioA: Radio<TRadioAToRadioBCarrier, TRadioBToRadioACarrier>,
    radioB: Radio<TRadioBToRadioACarrier, TRadioAToRadioBCarrier>,
  ): void {
    if (!radioA.isPairedTo(radioB) || !radioB.isPairedTo(radioA)) {
      throw new Error('Attempted to unpair radios that are not paired');
    }

    const channelIds = radioA.#pairedChannels.getPairedChannels({
      radioId: radioB.#id,
      guarantee:
        'Radio.unpair verifies radio is paired; paired radios share a channel',
    });

    channelIds.forEach((channelId) => {
      radioA.#unpair({ channelId, radioId: radioB.#id });
      radioB.#unpair({ channelId, radioId: radioA.#id });
    });
  }

  protected pair({
    channelId,
    radioId,
    listenerSet,
  }: PairInput<TOutgoingCarrier>): void {
    this.#outgoing.setRadioListenerSet({ channelId, radioId, listenerSet });
    this.#pairedChannels.addPairedChannel({ radioId, channelId });

    this.#state = RadioState.Running;
  }

  #unpair({ channelId, radioId }: ChannelRadioInput): void {
    this.#outgoing.deleteRadioListenerSet({ channelId, radioId });
    this.#pairedChannels.deletePairedChannel({ radioId, channelId });

    if (this.#outgoing.size === 0) {
      this.#state = RadioState.Closed;
    }
  }

  send(channelId: ChannelId, carrier: TOutgoingCarrier): void {
    if (!this.isPaired) {
      throw new Error(
        'A Radio cannot send unless it is paired to another Radio',
      );
    }

    this.#outgoing.getAllChannelListeners(channelId).forEach((listen) => {
      listen(carrier);
    });
  }

  listen(
    channelId: ChannelId,
    listener: Listener<TIncomingCarrier>,
  ): Unsubscriber {
    this.#incoming.addChannelListener({
      channelId,
      radioId: this.#id,
      listener,
    });

    const unsubscribe = (): void => {
      this.#incoming.removeChannelListener({
        channelId,
        radioId: this.#id,
        listener,
      });
    };

    return unsubscribe;
  }
}

export type AnyRadio = Radio<any, any>;

export type OutgoingCarrier<TRadio extends AnyRadio> = Parameters<
  TRadio['send']
>[1];
