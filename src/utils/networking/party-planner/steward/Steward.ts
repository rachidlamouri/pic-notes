import { CustomMap } from '../../../custom-collections/CustomMap';
import { CustomSet } from '../../../custom-collections/CustomSet';
import type { Unsubscriber } from '../../../functions/Unsubscriber';
import { assertIsOperable } from '../../../operability/isOperable';
import { partyScanner } from '../shared/PartyScanner';
import type { AnyRadio, OutgoingCarrier } from '../shared/Radio';
import { type RelayCarrier, RelayCarrierKind } from '../shared/RelayCarrier';
import type { SignalCarrier } from '../shared/SignalCarrier';
import type { Dispensable } from '../planner/fob/FobDispenser';
import type { StewardPlan } from './StewardPlan';
import { CustomList } from '../../../custom-collections/CustomList';

export type StewardContext<
  TDetailRadio extends AnyRadio,
  TSignalingRadio extends AnyRadio,
> = {
  detailRadio: TDetailRadio;
  signalingRadio: TSignalingRadio;
  stewardPlan: StewardPlan;
  fobDispenser: Dispensable;
};

type OnGreetingInput = {
  otherSideSoireeLocator: string;
};

type OnFarewellInput<TSignalingRadio extends AnyRadio> = {
  otherSideSoireeLocator: string;
  signalingCarrier: OutgoingCarrier<TSignalingRadio>;
};

type RelayToLiaisonInput = {
  signalCarrier: SignalCarrier;
  otherSideSoireeLocator: string;
};

export abstract class Steward<
  TDetailRadio extends AnyRadio,
  TSignalingRadio extends AnyRadio,
> {
  protected readonly detailChannelId = partyScanner.formatDetailChannelId();
  protected readonly systemChannelId = partyScanner.formatSystemChannelId();

  #tools: StewardContext<TDetailRadio, TSignalingRadio> | null = null;
  readonly #registeredLocators = new CustomSet<string>();
  readonly #relayUnsubscribersByLocator = new CustomMap<string, Unsubscriber[]>(
    {
      createValue: CustomList.createList,
    },
  );

  protected get tools(): StewardContext<TDetailRadio, TSignalingRadio> {
    assertIsOperable(
      this.#tools,
      'The tools cannot be accessed until init is called with tools',
    );

    return this.#tools;
  }

  init(tools: StewardContext<TDetailRadio, TSignalingRadio>): void {
    this.#tools = tools;

    this.#registerSingletonFobToLiaisonRelayListener();
    this.onInit();
  }

  protected abstract onInit(): void;

  protected relayFromLiaison(relayCarrier: RelayCarrier): void {
    const signalCarrier = relayCarrier.data;

    const terminal = this.tools.stewardPlan.receiverTerminals.assertGetTerminal(
      {
        routeId: signalCarrier.metadata.routeId,
        signalName: signalCarrier.metadata.signalName,
        guarantee:
          'Both soiree sides derive terminals from the same signal definitions',
      },
    );

    const channelId = partyScanner.formatSignalChannelId({
      routeId: terminal.routeId,
      signalName: terminal.signalName,
      otherSideSoireeLocator: terminal.isPerConnection
        ? relayCarrier.metadata.otherSideSoireeLocator
        : undefined,
    });

    this.tools.signalingRadio.send(channelId, signalCarrier);
  }

  /**
   * Registers a listener for each singleton fob.
   * Singleton fobs relay to all network connections.
   */
  #registerSingletonFobToLiaisonRelayListener(): void {
    this.tools.stewardPlan.singletonSenderTerminals.forEach((terminal) => {
      const channelId = partyScanner.formatSignalChannelId({
        routeId: terminal.routeId,
        signalName: terminal.signalName,
      });

      this.tools.signalingRadio.listen(channelId, (signalCarrier) => {
        this.#registeredLocators.forEach((otherSideSoireeLocator) => {
          this.relayToLiaison({ signalCarrier, otherSideSoireeLocator });
        });
      });
    });
  }

  protected onGreeting({ otherSideSoireeLocator }: OnGreetingInput): void {
    this.#registeredLocators.add(otherSideSoireeLocator);

    const unsubscribers = this.#registerPerConnectionFobToLiaisonRelayListener({
      otherSideSoireeLocator,
    });
    this.#relayUnsubscribersByLocator.set(
      otherSideSoireeLocator,
      unsubscribers,
    );

    this.tools.fobDispenser.dispense(otherSideSoireeLocator);
  }

  protected onFarewell({
    otherSideSoireeLocator,
    signalingCarrier,
  }: OnFarewellInput<TSignalingRadio>): void {
    const connectionChannelId = partyScanner.formatConnectionChannelId({
      otherSideSoireeLocator,
    });

    this.#registeredLocators.delete(otherSideSoireeLocator);

    this.#relayUnsubscribersByLocator
      .ephemeralGet(otherSideSoireeLocator)
      .forEach((unsubscribe) => {
        unsubscribe();
      });

    this.#relayUnsubscribersByLocator.delete(otherSideSoireeLocator);

    this.tools.signalingRadio.send(this.systemChannelId, signalingCarrier);
    this.tools.signalingRadio.send(connectionChannelId, signalingCarrier);

    this.tools.fobDispenser.dispose(otherSideSoireeLocator);
  }

  /** Registers a listener for each per-connection fob */
  #registerPerConnectionFobToLiaisonRelayListener({
    otherSideSoireeLocator,
  }: OnGreetingInput): Unsubscriber[] {
    const unsubscribers =
      this.tools.stewardPlan.perConnectionSenderTerminals.map((terminal) => {
        const channelId = partyScanner.formatSignalChannelId({
          routeId: terminal.routeId,
          signalName: terminal.signalName,
          otherSideSoireeLocator,
        });

        const unsubscribe = this.tools.signalingRadio.listen(
          channelId,
          (signalCarrier) => {
            this.relayToLiaison({ signalCarrier, otherSideSoireeLocator });
          },
        );

        return unsubscribe;
      });

    return unsubscribers;
  }

  protected relayToLiaison({
    signalCarrier,
    otherSideSoireeLocator,
  }: RelayToLiaisonInput): void {
    this.tools.detailRadio.send(this.detailChannelId, {
      kind: RelayCarrierKind.Relay,
      metadata: { otherSideSoireeLocator },
      data: signalCarrier,
    });
  }
}
