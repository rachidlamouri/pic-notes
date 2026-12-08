import { z } from 'zod';
import { plan } from '../plan';

export const readySignal = plan.defineSignal({
  name: 'ready',
  payload: z.void(),
  routes: [plan.routes.guest.valet],
});
