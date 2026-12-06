import type { StandardObject } from '../../../objects/StandardObject';
import { assertIsInoperable } from '../../../operability/assertIsInoperable';
import {
  BouncerToConciergeCarrierKind,
  type Eviction,
  type Rejection,
} from '../detail/BouncerToConciergeCarrier';
import {
  ConciergeToBouncerCarrierKind,
  type Proclamation,
} from '../detail/ConciergeToBouncerCarrier';
import { RelayCarrierKind } from '../shared/RelayCarrier';
import { SignalCarrierSchema } from '../shared/SignalCarrier';
import { Bouncer } from './Bouncer';
import type {
  BouncerAdapter,
  StarNetworkHostRemoveGuestInput,
  StarNetworkHostSendToGuestInput,
  StarNetworkHostStartHostingInput,
} from './SoireeAdapter';

export type GetHostIdInput = {
  hostCode: string;
};

export type OnStartHostingFailedInput = Rejection['data'];

export type OnHostingForcefullyStoppedInput = Eviction['data'];

export type OnGuestJoinedInput = {
  guestId: string;
  metadata: StandardObject;
};

export type OnGuestLeftInput = {
  guestId: string;
};

export type OnReceiveInput = {
  guestId: string;
  data: StandardObject;
};

export abstract class StarNetworkHostAdapter
  extends Bouncer
  implements BouncerAdapter
{
  abstract startHosting(input: StarNetworkHostStartHostingInput): void;

  abstract stopHosting(): void;

  abstract removeGuest(input: StarNetworkHostRemoveGuestInput): void;

  abstract sendToGuest(input: StarNetworkHostSendToGuestInput): void;

  protected getHostId({ hostCode }: GetHostIdInput): string {
    return this.formatVenueLocator(hostCode);
  }

  protected onInitLiaison(): void {
    StarNetworkHostAdapter.assertIsDelimiterFree({
      textName: 'appId',
      text: this.campusId,
      contextualReason: 'appId will conflict with party-planner id formatting',
    });

    this.radio.listen(this.detailChannelId, (carrier) => {
      switch (carrier.kind) {
        case ConciergeToBouncerCarrierKind.Proclamation:
          this.#onProclamation(carrier.data);
          break;
        case ConciergeToBouncerCarrierKind.Adjournment:
          this.stopHosting();
          break;
        case ConciergeToBouncerCarrierKind.Dismissal:
          this.removeGuest({ guestId: carrier.data.cohortLocator });
          break;
        case RelayCarrierKind.Relay:
          this.sendToGuest({
            guestId: carrier.metadata.otherSideSoireeLocator,
            data: carrier.data,
          });
          break;
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ConciergeToBouncerCarrierKind',
          );
      }
    });
  }

  #onProclamation({ venueId: hostCode }: Proclamation['data']): void {
    StarNetworkHostAdapter.assertIsDelimiterFree({
      textName: 'hostCode',
      text: hostCode,
      contextualReason:
        'hostCode will conflict with party-planner id formatting',
    });

    this.startHosting({ hostCode });
  }

  protected onHostingStarted(): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Commencement,
      metadata: {},
      data: {},
    });
  }

  protected onStartHostingFailed({ reason }: OnStartHostingFailedInput): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Rejection,
      metadata: {},
      data: { reason },
    });
  }

  protected onHostingForcefullyStopped({
    reason,
  }: OnHostingForcefullyStoppedInput): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Eviction,
      metadata: {},
      data: { reason },
    });
  }

  protected onHostingStopped(): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Dissolution,
      metadata: {},
      data: {},
    });
  }

  protected onGuestJoined({ guestId, metadata }: OnGuestJoinedInput): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Herald,
      metadata: {},
      data: { cohortLocator: guestId, metadata },
    });
  }

  protected onGuestLeft({ guestId }: OnGuestLeftInput): void {
    this.radio.send(this.detailChannelId, {
      kind: BouncerToConciergeCarrierKind.Unherald,
      metadata: {},
      data: { cohortLocator: guestId },
    });
  }

  protected onReceive({ guestId, data }: OnReceiveInput): void {
    this.radio.send(this.detailChannelId, {
      kind: RelayCarrierKind.Relay,
      metadata: { otherSideSoireeLocator: guestId },
      data: SignalCarrierSchema.parse(data),
    });
  }
}
