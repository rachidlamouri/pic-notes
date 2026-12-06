import { CustomSet } from '../../../custom-collections/CustomSet';
import { extractItem, splitList } from '../../../lists/splitList';
import {
  FobIssuance,
  type GenericFobIssuanceByRole,
  type FobRole,
  type SingleInstanceFobRole,
} from './fob/FobRole';
import { finalizePlan, type PlannedRolesForSide } from './finalizePlan';
import { NestedRoutes } from './NestedRoutes';
import type { GenericPartyPlan, PartyPlan } from './PartyPlan';
import type { GenericPlanFinalizer } from './PlanFinalizer';
import type { PlanPartyInput } from './PlanPartyInput';
import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import type { GenericRoute } from './Route';
import type { SignalDefiner } from './SignalDefinition';

const buildRolesForSide = (
  issuanceByRole: GenericFobIssuanceByRole,
  controllerRole: string,
): PlannedRolesForSide => {
  const allRoleEntries = Object.entries(issuanceByRole);

  const [singletonRoles, perConnectionRoles] = splitList({
    list: allRoleEntries,
    predicates: [
      [
        (entry) => entry[1] === FobIssuance.Singleton,
        (ordinal) => extractItem(ordinal)[0],
      ],
      [
        (entry) => entry[1] === FobIssuance.PerConnection,
        (ordinal) => extractItem(ordinal)[0],
      ],
    ],
  });

  const result: PlannedRolesForSide = {
    allRoles: new CustomSet(allRoleEntries.map(([role]) => role)),
    singletonRoles: new CustomSet(singletonRoles),
    perConnectionRoles: new CustomSet(perConnectionRoles),
    controllerRole,
  };

  return result;
};

export const planParty = <
  const TGuestFobIssuanceByRole extends GenericFobIssuanceByRole,
  const THostFobIssuanceByRole extends GenericFobIssuanceByRole,
  const TGuestControllerRole extends
    SingleInstanceFobRole<TGuestFobIssuanceByRole>,
  const THostControllerRole extends
    SingleInstanceFobRole<THostFobIssuanceByRole>,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
>(
  input: PlanPartyInput<
    TGuestFobIssuanceByRole,
    THostFobIssuanceByRole,
    TGuestControllerRole,
    THostControllerRole,
    TConnectionMetadataSchema
  >,
): PartyPlan<
  FobRole<TGuestFobIssuanceByRole>,
  FobRole<THostFobIssuanceByRole>,
  TGuestControllerRole,
  THostControllerRole,
  TGuestFobIssuanceByRole,
  THostFobIssuanceByRole,
  TConnectionMetadataSchema
> => {
  const guestFobRoles = buildRolesForSide(
    input.fobRoles.guest,
    input.fobRoles.guestControllerRole,
  );

  const hostFobRoles = buildRolesForSide(
    input.fobRoles.host,
    input.fobRoles.hostControllerRole,
  );

  const allRoutesList = guestFobRoles.allRoles.list().flatMap((guestRole) => {
    return hostFobRoles.allRoles.list().flatMap((hostRole) => {
      const guestToHostRoute: GenericRoute = {
        senderRole: guestRole,
        receiverRole: hostRole,
        id: `${guestRole}->${hostRole}`,
      };

      const hostToGuestRoute: GenericRoute = {
        senderRole: hostRole,
        receiverRole: guestRole,
        id: `${hostRole}->${guestRole}`,
      };

      return [guestToHostRoute, hostToGuestRoute];
    });
  });

  const nestedRoutes = new NestedRoutes(allRoutesList).toNestedObject();

  const finalize: GenericPlanFinalizer = (signalDefinitions) => {
    return finalizePlan({
      appId: input.appId,
      guestFobRoles,
      hostFobRoles,
      signalDefinitions,
      connectionMetadataSchema: input.connectionMetadataSchema,
    });
  };

  const defineSignal: SignalDefiner<string, string> = (signalDefinition) => {
    return signalDefinition;
  };

  const result = {
    routes: nestedRoutes,
    defineSignal,
    finalize,
  } satisfies GenericPartyPlan;

  return result as PartyPlan<
    FobRole<TGuestFobIssuanceByRole>,
    FobRole<THostFobIssuanceByRole>,
    TGuestControllerRole,
    THostControllerRole,
    TGuestFobIssuanceByRole,
    THostFobIssuanceByRole,
    TConnectionMetadataSchema
  >;
};
