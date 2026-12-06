import { assertIsInoperable } from '../../../operability/assertIsInoperable';
import { assertIsOperable } from '../../../operability/isOperable';
import type { StandardObject } from '../../../objects/StandardObject';
import {
  ButlerToChaperoneCarrierKind,
  type Harbinge,
} from '../detail/ButlerToChaperoneCarrier';
import {
  ChaperoneToButlerCarrierKind,
  type Rejection,
} from '../detail/ChaperoneToButlerCarrier';
import { RelayCarrierKind } from '../shared/RelayCarrier';
import { SignalCarrierSchema } from '../shared/SignalCarrier';
import { Chaperone } from './Chaperone';
import type {
  ChaperoneAdapter,
  StarNetworkGuestJoinInput,
  StarNetworkGuestSendInput,
} from './SoireeAdapter';

export type HostCodeInput = {
  hostCode: string;
};

export type OnJoinFailedInput = Rejection['data'];

export type OnForcedLeaveInput = Rejection['data'];

export type OnReceiveInput = {
  data: StandardObject;
};

export abstract class StarNetworkGuestAdapter
  extends Chaperone
  implements ChaperoneAdapter
{
  #hostCode: string | null = null;

  abstract join(input: StarNetworkGuestJoinInput): void;

  abstract leave(): void;

  abstract send(input: StarNetworkGuestSendInput): void;

  protected getHostId({ hostCode }: HostCodeInput): string {
    return this.formatVenueLocator(hostCode);
  }

  protected getGuestId({ hostCode }: HostCodeInput): string {
    return this.formatCohortLocator(hostCode);
  }

  protected onInitLiaison(): void {
    StarNetworkGuestAdapter.assertIsDelimiterFree({
      textName: 'appId',
      text: this.campusId,
      contextualReason: 'appId will conflict with party-planner id formatting',
    });

    StarNetworkGuestAdapter.assertIsDelimiterFree({
      textName: 'guestCode',
      text: this.cohortId,
      contextualReason:
        'guestCode will conflict with party-planner id formatting',
    });

    this.radio.listen(this.detailChannelId, (carrier) => {
      switch (carrier.kind) {
        case ButlerToChaperoneCarrierKind.Harbinge:
          this.#onHarbinge(carrier.data);
          break;
        case ButlerToChaperoneCarrierKind.Valediction:
          this.leave();
          break;
        case RelayCarrierKind.Relay:
          this.send({ data: carrier.data });
          break;
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ButlerToChaperoneCarrierKind',
          );
      }
    });
  }

  #onHarbinge({ venueId: hostCode, metadata }: Harbinge['data']): void {
    StarNetworkGuestAdapter.assertIsDelimiterFree({
      textName: 'hostCode',
      text: hostCode,
      contextualReason:
        'hostCode will conflict with party-planner id formatting',
    });

    this.#hostCode = hostCode;
    this.join({ hostCode, metadata });
  }

  protected onJoin(): void {
    assertIsOperable(
      this.#hostCode,
      'hostCode is cached in Harbinge before calling join on the subclass',
    );

    const venueLocator = this.formatVenueLocator(this.#hostCode);
    const cohortLocator = this.formatCohortLocator(this.#hostCode);

    this.radio.send(this.detailChannelId, {
      kind: ChaperoneToButlerCarrierKind.Admission,
      metadata: {},
      data: { venueLocator, cohortLocator },
    });
  }

  protected onJoinFailed({ reason }: OnJoinFailedInput): void {
    this.radio.send(this.detailChannelId, {
      kind: ChaperoneToButlerCarrierKind.Rejection,
      metadata: {},
      data: { reason },
    });
  }

  protected onForcedLeave({ reason }: OnForcedLeaveInput): void {
    assertIsOperable(
      this.#hostCode,
      'hostCode is cached in Harbinge before the guest can leave',
    );

    const venueLocator = this.formatVenueLocator(this.#hostCode);

    this.radio.send(this.detailChannelId, {
      kind: ChaperoneToButlerCarrierKind.Eviction,
      metadata: {},
      data: { reason, venueLocator },
    });
  }

  protected onLeave(): void {
    assertIsOperable(
      this.#hostCode,
      'hostCode is cached in Harbinge before the guest can leave',
    );

    const venueLocator = this.formatVenueLocator(this.#hostCode);

    this.radio.send(this.detailChannelId, {
      kind: ChaperoneToButlerCarrierKind.Departure,
      metadata: {},
      data: { venueLocator },
    });
  }

  protected onReceive({ data }: OnReceiveInput): void {
    assertIsOperable(
      this.#hostCode,
      'hostCode is cached in Harbinge before the subclass can receive',
    );

    const venueLocator = this.formatVenueLocator(this.#hostCode);

    this.radio.send(this.detailChannelId, {
      kind: RelayCarrierKind.Relay,
      metadata: { otherSideSoireeLocator: venueLocator },
      data: SignalCarrierSchema.parse(data),
    });
  }
}
