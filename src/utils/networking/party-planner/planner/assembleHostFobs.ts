import { isDefined } from '../../../undefined/isDefined';
import { StandardObjectSchema } from '../../../zod/StandardObjectSchema';
import type { StarNetworkHostFactory } from '../detail/DetailFactory';
import type { BouncerRadio, ConciergeDetailRadio } from '../detail/DetailRadio';
import type { GenericConnectionMetadataSchema } from '../shared/GenericConnectionMetadataSchema';
import { partyScanner } from '../shared/PartyScanner';
import { Radio } from '../shared/Radio';
import { SingleChannelRadio } from '../shared/SingleChannelRadio';
import { SignalCarrierKind } from '../shared/SignalCarrier';
import type {
  ConciergeSignalingRadio,
  VenueFobSignalingRadio,
} from '../signaling/SignalingRadio';
import { Concierge } from '../steward/Concierge';
import type { StewardPlan } from '../steward/StewardPlan';
import type { GenericBuiltFobs, GenericFobReceiver } from './fob/BuiltFobs';
import type {
  GenericConnectionFob,
  GenericFob,
  GenericSignalFob,
  GenericSystemFob,
} from './fob/Fob';
import { VenueConnectionController } from './fob/VenueConnectionController';
import { FobDispenser } from './fob/FobDispenser';
import type { GenericStewardSignaler } from './fob/StewardSignaler';
import {
  NestedSignalFunctions,
  type RoleSignalFunction,
} from './fob/NestedSignalFunctions';
import { HostController } from './fob/HostController';
import type {
  GenericSignalReceiver,
  GenericSignalRoute,
  GenericSignalSender,
} from './SignalRoute';
import { Bouncer } from '../liaison/Bouncer';

type AssembleHostFobsInput = {
  campusId: string;
  singletonRoles: string[];
  perConnectionRoles: string[];
  hostControllerRole: string;
  signalRoutes: GenericSignalRoute[];
  networkHostFactory: StarNetworkHostFactory;
  stewardPlan: StewardPlan;
  connectionMetadataSchema: GenericConnectionMetadataSchema;
};

export const assembleHostFobs = (
  input: AssembleHostFobsInput,
): GenericBuiltFobs => {
  const detailChannelId = partyScanner.formatDetailChannelId();
  const conciergeDetailRadio: ConciergeDetailRadio = new SingleChannelRadio({
    channelId: detailChannelId,
  });
  const bouncerRadio: BouncerRadio = new SingleChannelRadio({
    channelId: detailChannelId,
  });
  Radio.pair(conciergeDetailRadio, bouncerRadio, detailChannelId);

  const bouncer: Bouncer = input.networkHostFactory();
  bouncer.init({
    radio: bouncerRadio,
    campusId: input.campusId,
    subcontext: {},
  });

  const conciergeSignalingRadio: ConciergeSignalingRadio = new Radio({
    channelIds: [],
  });

  const dispenser = new FobDispenser({
    roles: input.perConnectionRoles,
    buildFob: (role, cohortLocator) => {
      return assembleHostFob({
        role,
        signalRoutes: input.signalRoutes,
        signalingRadio: conciergeSignalingRadio,
        hostControllerRole: input.hostControllerRole,
        cohortLocator: cohortLocator,
        connectionMetadataSchema: input.connectionMetadataSchema,
      });
    },
  });

  const concierge = new Concierge();
  concierge.init({
    detailRadio: conciergeDetailRadio,
    signalingRadio: conciergeSignalingRadio,
    stewardPlan: input.stewardPlan,
    fobDispenser: dispenser,
  });

  const staticFobEntries = input.singletonRoles.map((role) => {
    const fob = assembleHostFob({
      role,
      signalRoutes: input.signalRoutes,
      signalingRadio: conciergeSignalingRadio,
      hostControllerRole: input.hostControllerRole,
      connectionMetadataSchema: input.connectionMetadataSchema,
    });

    return [`${role}Fob`, fob] as const;
  });

  const fobReceiverEntries = input.perConnectionRoles.map(
    (role): [string, GenericFobReceiver] => {
      const capitalizedRole = `${role.charAt(0).toUpperCase()}${role.slice(1)}`;

      const fobReceiver: GenericFobReceiver = (listener) => {
        const unsubscribe = dispenser.register(role, listener);
        return unsubscribe;
      };

      return [`on${capitalizedRole}Fob`, fobReceiver] as const;
    },
  );

  const result = Object.fromEntries<GenericFob | GenericFobReceiver>([
    ...staticFobEntries,
    ...fobReceiverEntries,
  ]);

  return result;
};

type AssembleHostFobInput = {
  role: string;
  signalRoutes: GenericSignalRoute[];
  signalingRadio: ConciergeSignalingRadio;
  hostControllerRole: string;
  connectionMetadataSchema: GenericConnectionMetadataSchema;
  cohortLocator?: string;
};

const assembleHostFob = (input: AssembleHostFobInput): GenericFob => {
  const fobRadio: VenueFobSignalingRadio = new Radio({ channelIds: [] });

  const getSignalRouteChannelId = (signalRoute: GenericSignalRoute): string => {
    return partyScanner.formatSignalChannelId({
      routeId: signalRoute.routeId,
      signalName: signalRoute.signalName,
      otherSideSoireeLocator: input.cohortLocator,
    });
  };

  const senderRoutes = input.signalRoutes.filter((signalRoute) => {
    return signalRoute.senderRole === input.role;
  });

  const receiverRoutes = input.signalRoutes.filter((signalRoute) => {
    return signalRoute.receiverRole === input.role;
  });

  [...senderRoutes, ...receiverRoutes].forEach((signalRoute) => {
    Radio.pair(
      input.signalingRadio,
      fobRadio,
      getSignalRouteChannelId(signalRoute),
    );
  });

  const nestedSenderFunctions = new NestedSignalFunctions<GenericSignalSender>(
    senderRoutes.map((signalRoute) => {
      const send: GenericSignalSender = (payload) => {
        fobRadio.send(getSignalRouteChannelId(signalRoute), {
          kind: SignalCarrierKind.Signal,
          metadata: {
            signalName: signalRoute.signalName,
            routeId: signalRoute.routeId,
          },
          data: StandardObjectSchema.parse(payload),
        });
      };

      const roleSignalFunction: RoleSignalFunction<GenericSignalSender> = {
        role: signalRoute.receiverRole,
        signalName: signalRoute.signalName,
        signalFunction: send,
      };

      return roleSignalFunction;
    }),
  );

  const nestedReceiverFunctions =
    new NestedSignalFunctions<GenericSignalReceiver>(
      receiverRoutes.map((signalRoute) => {
        const on: GenericSignalReceiver = (listener) => {
          const unsubscribe = fobRadio.listen(
            getSignalRouteChannelId(signalRoute),
            (carrier) => {
              if (carrier.kind === SignalCarrierKind.Signal) {
                listener(carrier.data);
              }
            },
          );

          return unsubscribe;
        };

        const roleSignalFunction: RoleSignalFunction<GenericSignalReceiver> = {
          role: signalRoute.senderRole,
          signalName: signalRoute.signalName,
          signalFunction: on,
        };

        return roleSignalFunction;
      }),
    );

  const signal: GenericStewardSignaler = {
    send: nestedSenderFunctions.toNestedObject(),
    on: nestedReceiverFunctions.toNestedObject(),
  };

  if (input.role === input.hostControllerRole) {
    const systemChannelId = partyScanner.formatSystemChannelId();
    Radio.pair(input.signalingRadio, fobRadio, systemChannelId);

    const system = new HostController({
      radio: fobRadio,
      connectionMetadataSchema: input.connectionMetadataSchema,
    });

    return { signal, system } satisfies GenericSystemFob;
  }

  if (isDefined(input.cohortLocator)) {
    const connectionChannelId = partyScanner.formatConnectionChannelId({
      otherSideSoireeLocator: input.cohortLocator,
    });
    Radio.pair(input.signalingRadio, fobRadio, connectionChannelId);

    const connection = new VenueConnectionController({
      cohortLocator: input.cohortLocator,
      radio: fobRadio,
    });

    const dispose = (): void => {
      Radio.unpair(input.signalingRadio, fobRadio);
    };

    return { signal, connection, dispose } satisfies GenericConnectionFob;
  }

  return { signal } satisfies GenericSignalFob;
};
