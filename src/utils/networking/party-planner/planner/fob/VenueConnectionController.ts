import { CustomSet } from '../../../../custom-collections/CustomSet';
import { assertIsInoperable } from '../../../../operability/assertIsInoperable';
import type { Listener } from '../../shared/Listener';
import { partyScanner } from '../../shared/PartyScanner';
import { SignalCarrierKind } from '../../shared/SignalCarrier';
import { ConciergeToFobCarrierKind } from '../../signaling/ConciergeToFobCarrier';
import type { VenueFobSignalingRadio } from '../../signaling/SignalingRadio';
import type { ControlReceiver } from './StewardController';

type VenueConnectionControllerInput = {
  cohortLocator: string;
  radio: VenueFobSignalingRadio;
};

export class VenueConnectionController {
  readonly #disconnectedListeners = new CustomSet<Listener<void>>();
  #isConnected = true;

  #cohortLocator: string;

  get guestId() {
    return this.#cohortLocator;
  }

  readonly on: ControlReceiver<{
    disconnected: void;
  }>;

  get isConnected(): boolean {
    return this.#isConnected;
  }

  constructor({ cohortLocator, radio }: VenueConnectionControllerInput) {
    this.#cohortLocator = cohortLocator;

    const connectionChannelId = partyScanner.formatConnectionChannelId({
      otherSideSoireeLocator: cohortLocator,
    });

    radio.listen(connectionChannelId, (carrier) => {
      switch (carrier.kind) {
        case ConciergeToFobCarrierKind.GuestLeft:
          this.#isConnected = false;
          this.#disconnectedListeners.forEach((listener) => {
            listener();
          });
          break;
        case ConciergeToFobCarrierKind.HostingStarted:
        case ConciergeToFobCarrierKind.StartHostingFailed:
        case ConciergeToFobCarrierKind.HostingStopped:
        case ConciergeToFobCarrierKind.GuestJoined:
        case SignalCarrierKind.Signal:
          throw new Error(
            'Received an unexpected carrier on a connection channel',
          );
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ConciergeToFobCarrierKind',
          );
      }
    });

    this.on = {
      disconnected: (listener) => {
        const listeners = this.#disconnectedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
    };
  }
}
