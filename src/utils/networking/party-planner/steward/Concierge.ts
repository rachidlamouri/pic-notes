import { assertIsInoperable } from '../../../operability/assertIsInoperable';
import { BouncerToConciergeCarrierKind } from '../detail/BouncerToConciergeCarrier';
import { ConciergeToBouncerCarrierKind } from '../detail/ConciergeToBouncerCarrier';
import type { ConciergeDetailRadio } from '../detail/DetailRadio';
import { RelayCarrierKind } from '../shared/RelayCarrier';
import { SignalCarrierKind } from '../shared/SignalCarrier';
import { ConciergeToFobCarrierKind } from '../signaling/ConciergeToFobCarrier';
import { FobToConciergeCarrierKind } from '../signaling/FobToConciergeCarrier';
import type { ConciergeSignalingRadio } from '../signaling/SignalingRadio';
import { Steward } from './Steward';

export class Concierge extends Steward<
  ConciergeDetailRadio,
  ConciergeSignalingRadio
> {
  protected onInit(): void {
    this.tools.detailRadio.listen(this.detailChannelId, (carrier) => {
      switch (carrier.kind) {
        case BouncerToConciergeCarrierKind.Commencement:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ConciergeToFobCarrierKind.HostingStarted,
            metadata: {},
            data: {},
          });
          break;
        case BouncerToConciergeCarrierKind.Rejection:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ConciergeToFobCarrierKind.StartHostingFailed,
            metadata: {},
            data: carrier.data,
          });
          break;
        case BouncerToConciergeCarrierKind.Eviction:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ConciergeToFobCarrierKind.HostingStopped,
            metadata: {},
            data: carrier.data,
          });
          break;
        case BouncerToConciergeCarrierKind.Dissolution:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ConciergeToFobCarrierKind.HostingStopped,
            metadata: {},
            data: { reason: 'The host stopped on purpose' },
          });
          break;
        case BouncerToConciergeCarrierKind.Herald:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ConciergeToFobCarrierKind.GuestJoined,
            metadata: {},
            data: {
              guestId: carrier.data.cohortLocator,
              metadata: carrier.data.metadata,
            },
          });

          this.onGreeting({
            otherSideSoireeLocator: carrier.data.cohortLocator,
          });
          break;
        case BouncerToConciergeCarrierKind.Unherald:
          this.onFarewell({
            otherSideSoireeLocator: carrier.data.cohortLocator,
            signalingCarrier: {
              kind: ConciergeToFobCarrierKind.GuestLeft,
              metadata: {},
              data: { guestId: carrier.data.cohortLocator },
            },
          });
          break;
        case RelayCarrierKind.Relay:
          this.relayFromLiaison(carrier);
          break;
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on BouncerToConciergeCarrierKind',
          );
      }
    });

    this.tools.signalingRadio.listen(this.systemChannelId, (carrier) => {
      switch (carrier.kind) {
        case FobToConciergeCarrierKind.StartHosting:
          this.tools.detailRadio.send(this.detailChannelId, {
            kind: ConciergeToBouncerCarrierKind.Proclamation,
            metadata: {},
            data: { venueId: carrier.data.hostCode },
          });
          break;
        case FobToConciergeCarrierKind.StopHosting:
          this.tools.detailRadio.send(this.detailChannelId, {
            kind: ConciergeToBouncerCarrierKind.Adjournment,
            metadata: {},
            data: {},
          });
          break;
        case FobToConciergeCarrierKind.RemoveGuest:
          this.tools.detailRadio.send(this.detailChannelId, {
            kind: ConciergeToBouncerCarrierKind.Dismissal,
            metadata: {},
            data: { cohortLocator: carrier.data.guestId },
          });
          break;
        case SignalCarrierKind.Signal:
          throw new Error('Received a signal on the system channel');
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on FobToConciergeCarrierKind',
          );
      }
    });
  }
}
