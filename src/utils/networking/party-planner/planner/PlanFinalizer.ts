import type { Tuple } from '../../../lists/Tuple';
import type { Inhabiton } from '../../../lists/ListCardinality';
import type { GenericZodSchema } from '../../../zod/GenericZodSchema';
import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import type {
  StarNetworkGuestFactory,
  StarNetworkHostFactory,
} from '../detail/DetailFactory';
import type { BuiltGuestFobs, BuiltHostFobs } from './fob/BuiltFobs';
import type {
  FobIssuanceByRole,
  GenericFobIssuanceByRole,
} from './fob/FobRole';
import type { AllowedRoute } from './Route';
import type {
  GenericSignalDefinition,
  GenericSignalName,
  SignalDefinition,
} from './SignalDefinition';
import type {
  GenericSignalRoute,
  SignalDefinitionSignalRoute,
} from './SignalRoute';

export type FobBuilders<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TGuestFobIssuanceByRole extends FobIssuanceByRole<TGuestRole>,
  THostFobIssuanceByRole extends FobIssuanceByRole<THostRole>,
  TSignalRoute extends GenericSignalRoute,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = {
  buildHostFobs: (
    hostFactory: StarNetworkHostFactory,
  ) => BuiltHostFobs<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    THostFobIssuanceByRole,
    TSignalRoute,
    TConnectionMetadataSchema
  >;
  buildGuestFobs: (
    guestFactory: StarNetworkGuestFactory,
    guestId: string,
  ) => BuiltGuestFobs<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    TGuestFobIssuanceByRole,
    TSignalRoute,
    TConnectionMetadataSchema
  >;
};

export type GenericFobBuilders = FobBuilders<
  string,
  string,
  string,
  string,
  GenericFobIssuanceByRole,
  GenericFobIssuanceByRole,
  GenericSignalRoute,
  GenericConnectionMetadataSchema
>;

export type GenericPlanFinalizer = (
  signalDefinitions: Tuple<GenericSignalDefinition>,
) => GenericFobBuilders;

export type PlanFinalizer<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TGuestFobIssuanceByRole extends FobIssuanceByRole<TGuestRole>,
  THostFobIssuanceByRole extends FobIssuanceByRole<THostRole>,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = <
  const TSignalDefinitions extends Tuple<
    SignalDefinition<
      TGuestRole,
      THostRole,
      Inhabiton<AllowedRoute<TGuestRole, THostRole>>,
      GenericSignalName,
      GenericZodSchema
    >
  >,
>(
  signalDefinitions: TSignalDefinitions,
) => FobBuilders<
  TGuestRole,
  THostRole,
  TGuestControllerRole,
  THostControllerRole,
  TGuestFobIssuanceByRole,
  THostFobIssuanceByRole,
  SignalDefinitionSignalRoute<TSignalDefinitions[number]>,
  TConnectionMetadataSchema
>;
