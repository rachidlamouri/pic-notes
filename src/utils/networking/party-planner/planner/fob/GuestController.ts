import { CustomSet } from '../../../../custom-collections/CustomSet';
import { assertIsInoperable } from '../../../../operability/assertIsInoperable';
import { assertIsOperable } from '../../../../operability/isOperable';
import type { Listener } from '../../shared/Listener';
import type { MergeableReason } from '../../shared/MergeableReasonSchema';
import { partyScanner } from '../../shared/PartyScanner';
import { SignalCarrierKind } from '../../shared/SignalCarrier';
import { ButlerToFobCarrierKind } from '../../signaling/ButlerToFobCarrier';
import {
  FobToButlerCarrierKind,
  type JoinData,
} from '../../signaling/FobToButlerCarrier';
import type { CohortFobSignalingRadio } from '../../signaling/SignalingRadio';
import type { ControlReceiver, ControlSender } from './StewardController';
import { SystemController } from './SystemController';

type GuestControllerInput = {
  id: string;
  radio: CohortFobSignalingRadio;
};

export class GuestController extends SystemController {
  readonly #joinedListeners = new CustomSet<Listener<void>>();
  readonly #joinFailedListeners = new CustomSet<Listener<MergeableReason>>();
  readonly #leftListeners = new CustomSet<Listener<MergeableReason>>();
  #isConnected = false;
  #isConnecting = false;
  #guestId: string | null = null;
  #hostCode: string | null = null;

  readonly id: string;

  readonly send: ControlSender<{
    join: JoinData;
    leave: void;
  }>;

  readonly on: ControlReceiver<{
    joined: void;
    joinFailed: MergeableReason;
    left: MergeableReason;
  }>;

  get isConnected(): boolean {
    return this.#isConnected;
  }

  get isConnecting(): boolean {
    return this.#isConnecting;
  }

  get guestId(): string | null {
    return this.#guestId;
  }

  get hostCode(): string | null {
    return this.#hostCode;
  }

  assertGetConnectedGuestId(): string {
    assertIsOperable(
      this.guestId,
      'connection status was verified before id was accessed',
    );
    return this.guestId;
  }

  constructor({ id, radio }: GuestControllerInput) {
    super();

    this.id = id;

    const systemChannelId = partyScanner.formatSystemChannelId();

    radio.listen(systemChannelId, (carrier) => {
      switch (carrier.kind) {
        case ButlerToFobCarrierKind.Joined:
          this.#isConnected = true;
          this.#isConnecting = false;
          this.#guestId = carrier.data.guestId;
          this.notifyStatusChanged();
          this.#joinedListeners.forEach((listener) => {
            listener();
          });
          break;
        case ButlerToFobCarrierKind.JoinFailed:
          this.#isConnected = false;
          this.#isConnecting = false;
          this.#guestId = null;
          this.#hostCode = null;
          this.notifyStatusChanged();
          this.#joinFailedListeners.forEach((listener) => {
            listener(carrier.data);
          });
          break;
        case ButlerToFobCarrierKind.Left:
          this.#isConnected = false;
          this.#isConnecting = false;
          this.#guestId = null;
          this.#hostCode = null;
          this.notifyStatusChanged();
          this.#leftListeners.forEach((listener) => {
            listener(carrier.data);
          });
          break;
        case SignalCarrierKind.Signal:
          throw new Error('Received a signal on the system channel');
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ButlerToFobCarrierKind',
          );
      }
    });

    this.send = {
      join: ({ hostCode, metadata }) => {
        this.#hostCode = hostCode;
        this.#isConnecting = true;
        this.notifyStatusChanged();

        queueMicrotask(() => {
          radio.send(systemChannelId, {
            kind: FobToButlerCarrierKind.Join,
            metadata: {},
            data: { hostCode, metadata },
          });
        });
      },
      leave: () => {
        queueMicrotask(() => {
          radio.send(systemChannelId, {
            kind: FobToButlerCarrierKind.Leave,
            metadata: {},
            data: {},
          });
        });
      },
    };

    this.on = {
      joined: (listener) => {
        const listeners = this.#joinedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      joinFailed: (listener) => {
        const listeners = this.#joinFailedListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
      left: (listener) => {
        const listeners = this.#leftListeners;
        listeners.add(listener);

        return function cleanup(): void {
          listeners.delete(listener);
        };
      },
    };
  }
}
