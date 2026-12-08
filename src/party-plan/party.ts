import { plan } from './plan';
import { readySignal } from './signals/readySignal';
import { updateListSignal } from './signals/updateListSignal';

export const HOST_CODE = 'local';

export const { buildHostFobs, buildGuestFobs } = plan.finalize([
  readySignal,
  updateListSignal,
]);

export type AppHostFobs = ReturnType<typeof buildHostFobs>;

export type AppGuestFobs = ReturnType<typeof buildGuestFobs>;

export type HostFob = AppHostFobs['hostFob'];

export type GuestFob = AppGuestFobs['guestFob'];
