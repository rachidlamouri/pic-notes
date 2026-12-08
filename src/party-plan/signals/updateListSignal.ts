import { z } from 'zod';
import { MetaSchema } from '../../commands/metaSchema';
import { plan } from '../plan';

const UpdateListPayloadSchema = z.object({ list: z.array(MetaSchema) });

export const updateListSignal = plan.defineSignal({
  name: 'updateList',
  payload: UpdateListPayloadSchema,
  routes: [plan.routes.valet.guest],
});
