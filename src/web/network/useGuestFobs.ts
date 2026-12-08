import { useSyncExternalStore } from 'react';
import { buildGuestFobs } from '../../party-plan/party';
import { ShallowCopyStore } from '../../utils/custom-collections/ShallowCopyStore';
import { buildPartyPlugGuestAdapter } from '../../utils/networking/party-plug/PartyPlugGuestAdapter';

const { guestFob } = buildGuestFobs(buildPartyPlugGuestAdapter);

type GuestFobs = { guestFob: typeof guestFob };

const store = new ShallowCopyStore<GuestFobs>({
  initialValue: { guestFob },
  registrar: guestFob.system.onStatusChanged,
});

export const useGuestFobs = (): GuestFobs => {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
};
