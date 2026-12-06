import type { StandardObject } from '../../../objects/StandardObject';

export type StarNetworkGuestJoinInput = {
  hostCode: string;
  metadata: StandardObject;
};

export type StarNetworkGuestSendInput = {
  data: StandardObject;
};

export type ChaperoneAdapter = {
  join(input: StarNetworkGuestJoinInput): void;
  leave(): void;
  send(input: StarNetworkGuestSendInput): void;
};

export type StarNetworkHostStartHostingInput = {
  hostCode: string;
};

export type StarNetworkHostRemoveGuestInput = {
  guestId: string;
};

export type StarNetworkHostSendToGuestInput = {
  guestId: string;
  data: StandardObject;
};

export type BouncerAdapter = {
  startHosting(input: StarNetworkHostStartHostingInput): void;
  stopHosting(): void;
  removeGuest(input: StarNetworkHostRemoveGuestInput): void;
  sendToGuest(input: StarNetworkHostSendToGuestInput): void;
};
