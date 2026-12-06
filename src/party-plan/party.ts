import { plan } from './plan';
import { pingSignal } from './signals/pingSignal';

export const HOST_CODE = 'local';

export const { buildHostFobs, buildGuestFobs } = plan.finalize([pingSignal]);

export type AppHostFobs = ReturnType<typeof buildHostFobs>;

export type AppGuestFobs = ReturnType<typeof buildGuestFobs>;

export type HostFob = AppHostFobs['hostFob'];

export type GuestFob = AppGuestFobs['guestFob'];
