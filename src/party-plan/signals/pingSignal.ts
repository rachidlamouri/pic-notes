import { plan } from '../plan';
import { EmptyObjectSchema } from '../../utils/zod/EmptyObjectSchema';

export const pingSignal = plan.defineSignal({
  name: 'ping',
  payload: EmptyObjectSchema,
  routes: [plan.routes.guest.host, plan.routes.host.guest],
});
