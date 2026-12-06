import { isDefined } from '../../../undefined/isDefined';

export enum ChannelKind {
  Detail = 'Detail',
  Signaling = 'Signaling',
}

export enum SignalingChannelKind {
  Signal = 'signal',
  System = 'system',
  Connection = 'connection',
}

const CHANNEL_ID_DELIMITER = ':';

type FormatConnectionChannelIdInput = {
  otherSideSoireeLocator: string;
};

type FormatSignalingChannelIdInput = {
  routeId: string;
  signalName: string;
  otherSideSoireeLocator?: string;
};

class PartyScanner {
  formatDetailChannelId(): string {
    return ChannelKind.Detail;
  }

  formatSystemChannelId(): string {
    return [ChannelKind.Signaling, SignalingChannelKind.System].join(
      CHANNEL_ID_DELIMITER,
    );
  }

  formatConnectionChannelId({
    otherSideSoireeLocator,
  }: FormatConnectionChannelIdInput): string {
    return [
      ChannelKind.Signaling,
      SignalingChannelKind.Connection,
      otherSideSoireeLocator,
    ].join(CHANNEL_ID_DELIMITER);
  }

  formatSignalChannelId({
    routeId,
    signalName,
    otherSideSoireeLocator,
  }: FormatSignalingChannelIdInput): string {
    const parts = [
      ChannelKind.Signaling,
      SignalingChannelKind.Signal,
      routeId,
      signalName,
      otherSideSoireeLocator,
    ].filter(isDefined);

    return parts.join(CHANNEL_ID_DELIMITER);
  }
}

export const partyScanner = new PartyScanner();
