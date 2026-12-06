import { assertIsInoperable } from '../../../operability/assertIsInoperable';
import { ButlerToChaperoneCarrierKind } from '../detail/ButlerToChaperoneCarrier';
import { ChaperoneToButlerCarrierKind } from '../detail/ChaperoneToButlerCarrier';
import type { ButlerDetailRadio } from '../detail/DetailRadio';
import { RelayCarrierKind } from '../shared/RelayCarrier';
import { SignalCarrierKind } from '../shared/SignalCarrier';
import { ButlerToFobCarrierKind } from '../signaling/ButlerToFobCarrier';
import { FobToButlerCarrierKind } from '../signaling/FobToButlerCarrier';
import type { ButlerSignalingRadio } from '../signaling/SignalingRadio';
import { Steward } from './Steward';

export class Butler extends Steward<ButlerDetailRadio, ButlerSignalingRadio> {
  protected onInit(): void {
    this.tools.detailRadio.listen(this.detailChannelId, (carrier) => {
      switch (carrier.kind) {
        case ChaperoneToButlerCarrierKind.Admission:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ButlerToFobCarrierKind.Joined,
            metadata: {},
            data: { guestId: carrier.data.cohortLocator },
          });

          this.onGreeting({
            otherSideSoireeLocator: carrier.data.venueLocator,
          });
          break;
        case ChaperoneToButlerCarrierKind.Rejection:
          this.tools.signalingRadio.send(this.systemChannelId, {
            kind: ButlerToFobCarrierKind.JoinFailed,
            metadata: {},
            data: carrier.data,
          });
          break;
        case ChaperoneToButlerCarrierKind.Eviction:
          this.onFarewell({
            otherSideSoireeLocator: carrier.data.venueLocator,
            signalingCarrier: {
              kind: ButlerToFobCarrierKind.Left,
              metadata: {},
              data: { reason: carrier.data.reason },
            },
          });
          break;
        case ChaperoneToButlerCarrierKind.Departure:
          this.onFarewell({
            otherSideSoireeLocator: carrier.data.venueLocator,
            signalingCarrier: {
              kind: ButlerToFobCarrierKind.Left,
              metadata: {},
              data: { reason: 'The guest left on purpose' },
            },
          });
          break;
        case RelayCarrierKind.Relay:
          this.relayFromLiaison(carrier);
          break;
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on ChaperoneToButlerCarrierKind',
          );
      }
    });

    this.tools.signalingRadio.listen(this.systemChannelId, (carrier) => {
      switch (carrier.kind) {
        case FobToButlerCarrierKind.Join:
          this.tools.detailRadio.send(this.detailChannelId, {
            kind: ButlerToChaperoneCarrierKind.Harbinge,
            metadata: {},
            data: {
              venueId: carrier.data.hostCode,
              metadata: carrier.data.metadata,
            },
          });
          break;
        case FobToButlerCarrierKind.Leave:
          this.tools.detailRadio.send(this.detailChannelId, {
            kind: ButlerToChaperoneCarrierKind.Valediction,
            metadata: {},
            data: {},
          });
          break;
        case SignalCarrierKind.Signal:
          throw new Error('Received a signal on the system channel');
        default:
          assertIsInoperable(
            carrier,
            'The switch is exhaustive on FobToButlerCarrierKind',
          );
      }
    });
  }
}
