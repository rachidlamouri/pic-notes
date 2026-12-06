import { CustomSet } from '../../../../custom-collections/CustomSet';
import { assertIsInoperable } from '../../../../operability/assertIsInoperable';
import type { Listener } from '../../shared/Listener';
import { partyScanner } from '../../shared/PartyScanner';
import { SignalCarrierKind } from '../../shared/SignalCarrier';
import { ButlerToFobCarrierKind } from '../../signaling/ButlerToFobCarrier';
import type { CohortFobSignalingRadio } from '../../signaling/SignalingRadio';
import type { ControlReceiver } from './StewardController';

type CohortConnectionControllerInput = {
  venueLocator: string;
  radio: CohortFobSignalingRadio;
};

export class CohortConnectionController {
  readonly #disconnectedListeners = new CustomSet<Listener<void>>();
  #isConnected = true;

  #venueLocator: string;

  get hostId() {
    return this.#venueLocator;
  }

  readonly on: ControlReceiver<{
    disconnected: void;
  }>;

  get isConnected(): boolean {
    return this.#isConnected;
  }

  constructor({ venueLocator, radio }: CohortConnectionControllerInput) {
    this.#venueLocator = venueLocator;

    const connectionChannelId = partyScanner.formatConnectionChannelId({
      otherSideSoireeLocator: venueLocator,
    });

    radio.listen(connectionChannelId, (carrier) => {
      switch (carrier.kind) {
        case ButlerToFobCarrierKind.Left:
          this.#isConnected = false;
          this.#disconnectedListeners.forEach((listen) => {
            listen();
          });
          break;
        case ButlerToFobCarrierKind.Joined:
        case ButlerToFobCarrierKind.JoinFailed:
        case SignalCarrierKind.Signal:
          throw new Error(
            'Received an unexpected carrier on a connection channel',
          );
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ButlerToFobCarrierKind',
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
