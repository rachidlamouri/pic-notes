import { CustomSet } from '../../../../custom-collections/CustomSet';
import { assertIsInoperable } from '../../../../operability/assertIsInoperable';
import type { Listener } from '../../shared/Listener';
import type { GenericConnectionMetadataSchema } from '../../shared/GenericConnectionMetadataSchema';
import type { MergeableGuestId } from '../../shared/MergeableGuestIdSchema';
import type { MergeableHostCode } from '../../shared/MergeableHostCodeSchema';
import type { MergeableReason } from '../../shared/MergeableReasonSchema';
import { partyScanner } from '../../shared/PartyScanner';
import { SignalCarrierKind } from '../../shared/SignalCarrier';
import {
  ConciergeToFobCarrierKind,
  type GuestJoinedData,
} from '../../signaling/ConciergeToFobCarrier';
import { FobToConciergeCarrierKind } from '../../signaling/FobToConciergeCarrier';
import type { VenueFobSignalingRadio } from '../../signaling/SignalingRadio';
import type { ControlReceiver, ControlSender } from './StewardController';
import { SystemController } from './SystemController';

type HostControllerInput = {
  radio: VenueFobSignalingRadio;
  connectionMetadataSchema: GenericConnectionMetadataSchema;
};

export class HostController extends SystemController {
  readonly #hostingStartedListeners = new CustomSet<Listener<void>>();
  readonly #startHostingFailedListeners = new CustomSet<
    Listener<MergeableReason>
  >();
  readonly #hostingStoppedListeners = new CustomSet<
    Listener<MergeableReason>
  >();
  readonly #guestJoinedListeners = new CustomSet<Listener<GuestJoinedData>>();
  readonly #guestLeftListeners = new CustomSet<Listener<MergeableGuestId>>();
  #isHosting = false;
  #isStartingHosting = false;

  readonly send: ControlSender<{
    startHosting: MergeableHostCode;
    stopHosting: void;
    removeGuest: MergeableGuestId;
  }>;

  readonly on: ControlReceiver<{
    hostingStarted: void;
    startHostingFailed: MergeableReason;
    hostingStopped: MergeableReason;
    guestJoined: GuestJoinedData;
    guestLeft: MergeableGuestId;
  }>;

  get isHosting(): boolean {
    return this.#isHosting;
  }

  get isStartingHosting(): boolean {
    return this.#isStartingHosting;
  }

  constructor({ radio, connectionMetadataSchema }: HostControllerInput) {
    super();

    const systemChannelId = partyScanner.formatSystemChannelId();

    radio.listen(systemChannelId, (carrier) => {
      switch (carrier.kind) {
        case ConciergeToFobCarrierKind.HostingStarted:
          this.#isHosting = true;
          this.#isStartingHosting = false;
          this.notifyStatusChanged();
          this.#hostingStartedListeners.forEach((listener) => {
            listener();
          });
          break;
        case ConciergeToFobCarrierKind.StartHostingFailed:
          this.#isHosting = false;
          this.#isStartingHosting = false;
          this.notifyStatusChanged();
          this.#startHostingFailedListeners.forEach((listener) => {
            listener(carrier.data);
          });
          break;
        case ConciergeToFobCarrierKind.HostingStopped:
          this.#isHosting = false;
          this.#isStartingHosting = false;
          this.notifyStatusChanged();
          this.#hostingStoppedListeners.forEach((listener) => {
            listener(carrier.data);
          });
          break;
        case ConciergeToFobCarrierKind.GuestJoined: {
          const metadata = connectionMetadataSchema.parse(
            carrier.data.metadata,
          );

          this.#guestJoinedListeners.forEach((listener) => {
            listener({ guestId: carrier.data.guestId, metadata });
          });
          break;
        }
        case ConciergeToFobCarrierKind.GuestLeft:
          this.#guestLeftListeners.forEach((listener) => {
            listener(carrier.data);
          });
          break;
        case SignalCarrierKind.Signal:
          throw new Error('Received a signal on the system channel');
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ConciergeToFobCarrierKind',
          );
      }
    });

    this.send = {
      startHosting: ({ hostCode }) => {
        this.#isStartingHosting = true;
        this.notifyStatusChanged();

        queueMicrotask(() => {
          radio.send(systemChannelId, {
            kind: FobToConciergeCarrierKind.StartHosting,
            metadata: {},
            data: { hostCode },
          });
        });
      },
      stopHosting: () => {
        queueMicrotask(() => {
          radio.send(systemChannelId, {
            kind: FobToConciergeCarrierKind.StopHosting,
            metadata: {},
            data: {},
          });
        });
      },
      removeGuest: ({ guestId }) => {
        queueMicrotask(() => {
          radio.send(systemChannelId, {
            kind: FobToConciergeCarrierKind.RemoveGuest,
            metadata: {},
            data: { guestId },
          });
        });
      },
    };

    this.on = {
      hostingStarted: (listener) => {
        const listeners = this.#hostingStartedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      startHostingFailed: (listener) => {
        const listeners = this.#startHostingFailedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      hostingStopped: (listener) => {
        const listeners = this.#hostingStoppedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      guestJoined: (listener) => {
        const listeners = this.#guestJoinedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      guestLeft: (listener) => {
        const listeners = this.#guestLeftListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
    };
  }
}
