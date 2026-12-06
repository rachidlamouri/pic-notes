import type { CustomSet } from '../../../custom-collections/CustomSet';
import { extractItem, ItemOrdinal, splitList } from '../../../lists/splitList';
import type { Tuple } from '../../../lists/Tuple';
import {
  ReceiverTerminalLookup,
  type SignalTerminal,
  type StewardPlan,
} from '../steward/StewardPlan';
import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import { assembleGuestFobs } from './assembleGuestFobs';
import { assembleHostFobs } from './assembleHostFobs';
import type { GenericFobBuilders } from './PlanFinalizer';
import type { GenericSignalDefinition } from './SignalDefinition';
import type { GenericSignalRoute } from './SignalRoute';

export type PlannedRolesForSide = {
  allRoles: CustomSet<string>;
  singletonRoles: CustomSet<string>;
  perConnectionRoles: CustomSet<string>;
  controllerRole: string;
};

type FinalizePlanInput = {
  appId: string;
  guestFobRoles: PlannedRolesForSide;
  hostFobRoles: PlannedRolesForSide;
  signalDefinitions: Tuple<GenericSignalDefinition>;
  connectionMetadataSchema: GenericConnectionMetadataSchema;
};

type SignalEnd = {
  isSender: boolean;
  isReceiver: boolean;
  role: string;
  routeId: string;
  signalName: string;
};

type BuildStewardPlanInput = {
  plannedRoles: PlannedRolesForSide;
  signalEnds: SignalEnd[];
};

const buildStewardPlan = ({
  plannedRoles,
  signalEnds,
}: BuildStewardPlanInput): StewardPlan => {
  const isSingletonRole = (role: string) => {
    return plannedRoles.singletonRoles.has(role);
  };
  const isPerConnectionRole = (role: string) => {
    return plannedRoles.perConnectionRoles.has(role);
  };

  const toSignalTerminal = (
    ordinal: ItemOrdinal<SignalEnd>,
  ): SignalTerminal => {
    const signalEnd = extractItem(ordinal);
    const terminal: SignalTerminal = {
      routeId: signalEnd.routeId,
      signalName: signalEnd.signalName,
      isPerConnection: isPerConnectionRole(signalEnd.role),
    };
    return terminal;
  };

  const [singletonSenders, perConnectionSenders, receivers] = splitList({
    list: signalEnds,
    predicates: [
      [(end) => end.isSender && isSingletonRole(end.role), toSignalTerminal],
      [
        (end) => end.isSender && isPerConnectionRole(end.role),
        toSignalTerminal,
      ],
      [(end) => end.isReceiver, toSignalTerminal],
    ],
  });

  const result: StewardPlan = {
    receiverTerminals: new ReceiverTerminalLookup(receivers),
    singletonSenderTerminals: singletonSenders,
    perConnectionSenderTerminals: perConnectionSenders,
  };

  return result;
};

export const finalizePlan = (input: FinalizePlanInput): GenericFobBuilders => {
  const signalRoutes: GenericSignalRoute[] = input.signalDefinitions.flatMap(
    (signalDefinition) => {
      return signalDefinition.routes.map((route) => {
        return {
          senderRole: route.senderRole,
          receiverRole: route.receiverRole,
          routeId: route.id,
          signalName: signalDefinition.name,
          payload: signalDefinition.payload,
        };
      });
    },
  );

  const signalEnds: SignalEnd[] = input.signalDefinitions.flatMap(
    (signalDefinition) => {
      return signalDefinition.routes.flatMap((route) => {
        const senderEnd: SignalEnd = {
          isSender: true,
          isReceiver: false,
          role: route.senderRole,
          routeId: route.id,
          signalName: signalDefinition.name,
        };

        const receiverEnd: SignalEnd = {
          isSender: false,
          isReceiver: true,
          role: route.receiverRole,
          routeId: route.id,
          signalName: signalDefinition.name,
        };

        return [senderEnd, receiverEnd];
      });
    },
  );

  const [guestEnds, hostEnds] = splitList({
    list: signalEnds,
    predicates: [
      [(end) => input.guestFobRoles.allRoles.has(end.role), extractItem],
      [(end) => input.hostFobRoles.allRoles.has(end.role), extractItem],
    ],
  });

  const cohortStewardPlan = buildStewardPlan({
    plannedRoles: input.guestFobRoles,
    signalEnds: guestEnds,
  });

  const venueStewardPlan = buildStewardPlan({
    plannedRoles: input.hostFobRoles,
    signalEnds: hostEnds,
  });

  const result: GenericFobBuilders = {
    buildHostFobs: (networkHostFactory) => {
      return assembleHostFobs({
        campusId: input.appId,
        singletonRoles: input.hostFobRoles.singletonRoles.list(),
        perConnectionRoles: input.hostFobRoles.perConnectionRoles.list(),
        hostControllerRole: input.hostFobRoles.controllerRole,
        signalRoutes,
        networkHostFactory,
        stewardPlan: venueStewardPlan,
        connectionMetadataSchema: input.connectionMetadataSchema,
      });
    },
    buildGuestFobs: (networkGuestFactory, guestId) => {
      return assembleGuestFobs({
        campusId: input.appId,
        cohortId: guestId,
        singletonRoles: input.guestFobRoles.singletonRoles.list(),
        perConnectionRoles: input.guestFobRoles.perConnectionRoles.list(),
        guestControllerRole: input.guestFobRoles.controllerRole,
        signalRoutes,
        networkGuestFactory,
        stewardPlan: cohortStewardPlan,
      });
    },
  };

  return result;
};
