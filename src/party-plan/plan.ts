import { FobIssuance } from '../utils/networking/party-planner/planner/fob/FobRole';
import { planParty } from '../utils/networking/party-planner/planner/planParty';
import { EmptyObjectSchema } from '../utils/zod/EmptyObjectSchema';

export const plan = planParty({
  appId: '0e01ade4-307e-4ce1-b865-f8b0e8ee38e6',
  fobRoles: {
    guest: {
      guest: FobIssuance.Singleton,
    },
    guestControllerRole: 'guest',
    host: {
      host: FobIssuance.Singleton,
      valet: FobIssuance.PerConnection,
    },
    hostControllerRole: 'host',
  },
  connectionMetadataSchema: EmptyObjectSchema,
});
