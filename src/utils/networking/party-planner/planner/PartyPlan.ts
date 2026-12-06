import { RouteByReceiverBySender } from './Route';
import { SignalDefiner } from './SignalDefinition';
import { Merge } from 'type-fest';
import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import type { FobIssuanceByRole } from './fob/FobRole';
import type { GenericPlanFinalizer, PlanFinalizer } from './PlanFinalizer';

export type PartyPlanRoutes<
  TGuestRole extends string,
  THostRole extends string,
> = Merge<
  RouteByReceiverBySender<TGuestRole, THostRole>,
  RouteByReceiverBySender<THostRole, TGuestRole>
>;

export type PartyPlan<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TGuestFobIssuanceByRole extends FobIssuanceByRole<TGuestRole>,
  THostFobIssuanceByRole extends FobIssuanceByRole<THostRole>,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = {
  routes: PartyPlanRoutes<TGuestRole, THostRole>;
  defineSignal: SignalDefiner<TGuestRole, THostRole>;
  finalize: PlanFinalizer<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    TGuestFobIssuanceByRole,
    THostFobIssuanceByRole,
    TConnectionMetadataSchema
  >;
};

export type GenericPartyPlan = {
  routes: PartyPlanRoutes<string, string>;
  defineSignal: SignalDefiner<string, string>;
  finalize: GenericPlanFinalizer;
};
