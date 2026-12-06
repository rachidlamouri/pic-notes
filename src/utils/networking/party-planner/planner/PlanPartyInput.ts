import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import type {
  GenericFobIssuanceByRole,
  SingleInstanceFobRole,
} from './fob/FobRole';

type RestrictedFobIssuanceByRole<
  TGuestFobIssuanceByRole extends GenericFobIssuanceByRole,
  THostFobIssuanceByRole extends GenericFobIssuanceByRole,
> = {
  [TRole in keyof THostFobIssuanceByRole]: TRole extends keyof TGuestFobIssuanceByRole
    ? never
    : THostFobIssuanceByRole[TRole];
};

type FobRoleDefinitionBySide<
  TGuestFobIssuanceByRole extends GenericFobIssuanceByRole,
  THostFobIssuanceByRole extends GenericFobIssuanceByRole,
  TGuestControllerRole extends SingleInstanceFobRole<TGuestFobIssuanceByRole>,
  THostControllerRole extends SingleInstanceFobRole<THostFobIssuanceByRole>,
> = {
  guest: TGuestFobIssuanceByRole;
  guestControllerRole: TGuestControllerRole;
  host: RestrictedFobIssuanceByRole<
    TGuestFobIssuanceByRole,
    THostFobIssuanceByRole
  >;
  hostControllerRole: THostControllerRole;
};

export type PlanPartyInput<
  TGuestFobIssuanceByRole extends GenericFobIssuanceByRole,
  THostFobIssuanceByRole extends GenericFobIssuanceByRole,
  TGuestControllerRole extends SingleInstanceFobRole<TGuestFobIssuanceByRole>,
  THostControllerRole extends SingleInstanceFobRole<THostFobIssuanceByRole>,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = {
  appId: string;
  fobRoles: FobRoleDefinitionBySide<
    TGuestFobIssuanceByRole,
    THostFobIssuanceByRole,
    TGuestControllerRole,
    THostControllerRole
  >;
  connectionMetadataSchema: TConnectionMetadataSchema;
};
