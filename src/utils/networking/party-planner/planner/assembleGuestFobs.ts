import { isDefined } from '../../../undefined/isDefined';
import { StandardObjectSchema } from '../../../zod/StandardObjectSchema';
import type { StarNetworkGuestFactory } from '../detail/DetailFactory';
import type { ButlerDetailRadio, ChaperoneRadio } from '../detail/DetailRadio';
import { partyScanner } from '../shared/PartyScanner';
import { Radio } from '../shared/Radio';
import { SingleChannelRadio } from '../shared/SingleChannelRadio';
import { SignalCarrierKind } from '../shared/SignalCarrier';
import type {
  ButlerSignalingRadio,
  CohortFobSignalingRadio,
} from '../signaling/SignalingRadio';
import { Butler } from '../steward/Butler';
import type { StewardPlan } from '../steward/StewardPlan';
import type { GenericBuiltFobs, GenericFobReceiver } from './fob/BuiltFobs';
import { CohortConnectionController } from './fob/CohortConnectionController';
import type {
  GenericConnectionFob,
  GenericFob,
  GenericSignalFob,
  GenericSystemFob,
} from './fob/Fob';
import { FobDispenser } from './fob/FobDispenser';
import { GuestController } from './fob/GuestController';
import {
  NestedSignalFunctions,
  type RoleSignalFunction,
} from './fob/NestedSignalFunctions';
import type { GenericStewardSignaler } from './fob/StewardSignaler';
import type {
  GenericSignalReceiver,
  GenericSignalRoute,
  GenericSignalSender,
} from './SignalRoute';

type AssembleGuestFobsInput = {
  campusId: string;
  cohortId: string;
  singletonRoles: string[];
  perConnectionRoles: string[];
  guestControllerRole: string;
  signalRoutes: GenericSignalRoute[];
  networkGuestFactory: StarNetworkGuestFactory;
  stewardPlan: StewardPlan;
};

export const assembleGuestFobs = (
  input: AssembleGuestFobsInput,
): GenericBuiltFobs => {
  const detailChannelId = partyScanner.formatDetailChannelId();
  const butlerDetailRadio: ButlerDetailRadio = new SingleChannelRadio({
    channelId: detailChannelId,
  });
  const chaperoneRadio: ChaperoneRadio = new SingleChannelRadio({
    channelId: detailChannelId,
  });
  Radio.pair(butlerDetailRadio, chaperoneRadio, detailChannelId);

  const chaperone = input.networkGuestFactory();
  chaperone.init({
    radio: chaperoneRadio,
    campusId: input.campusId,
    subcontext: { cohortId: input.cohortId },
  });

  const butlerSignalingRadio: ButlerSignalingRadio = new Radio({
    channelIds: [],
  });

  const dispenser = new FobDispenser({
    roles: input.perConnectionRoles,
    buildFob: (role, venueLocator) => {
      return assembleGuestFob({
        cohortId: input.cohortId,
        role,
        signalRoutes: input.signalRoutes,
        signalingRadio: butlerSignalingRadio,
        guestControllerRole: input.guestControllerRole,
        venueLocator,
      });
    },
  });

  const butler = new Butler();
  butler.init({
    detailRadio: butlerDetailRadio,
    signalingRadio: butlerSignalingRadio,
    stewardPlan: input.stewardPlan,
    fobDispenser: dispenser,
  });

  const staticFobEntries = input.singletonRoles.map((role) => {
    const fob = assembleGuestFob({
      cohortId: input.cohortId,
      role,
      signalRoutes: input.signalRoutes,
      signalingRadio: butlerSignalingRadio,
      guestControllerRole: input.guestControllerRole,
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

type AssembleGuestFobInput = {
  cohortId: string;
  role: string;
  signalRoutes: GenericSignalRoute[];
  signalingRadio: ButlerSignalingRadio;
  guestControllerRole: string;
  venueLocator?: string;
};

const assembleGuestFob = (input: AssembleGuestFobInput): GenericFob => {
  const fobRadio: CohortFobSignalingRadio = new Radio({ channelIds: [] });

  const toChannelId = (signalRoute: GenericSignalRoute): string => {
    return partyScanner.formatSignalChannelId({
      routeId: signalRoute.routeId,
      signalName: signalRoute.signalName,
      otherSideSoireeLocator: input.venueLocator,
    });
  };

  const senderRoutes = input.signalRoutes.filter((signalRoute) => {
    return signalRoute.senderRole === input.role;
  });

  const receiverRoutes = input.signalRoutes.filter((signalRoute) => {
    return signalRoute.receiverRole === input.role;
  });

  [...senderRoutes, ...receiverRoutes].forEach((signalRoute) => {
    Radio.pair(input.signalingRadio, fobRadio, toChannelId(signalRoute));
  });

  const nestedSenderFunctions = new NestedSignalFunctions<GenericSignalSender>(
    senderRoutes.map((signalRoute) => {
      const send: GenericSignalSender = (payload) => {
        fobRadio.send(toChannelId(signalRoute), {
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
            toChannelId(signalRoute),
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

  if (input.role === input.guestControllerRole) {
    const systemChannelId = partyScanner.formatSystemChannelId();
    Radio.pair(input.signalingRadio, fobRadio, systemChannelId);

    const system = new GuestController({
      id: input.cohortId,
      radio: fobRadio,
    });

    return { signal, system } satisfies GenericSystemFob;
  }

  if (isDefined(input.venueLocator)) {
    const connectionChannelId = partyScanner.formatConnectionChannelId({
      otherSideSoireeLocator: input.venueLocator,
    });
    Radio.pair(input.signalingRadio, fobRadio, connectionChannelId);

    const connection = new CohortConnectionController({
      venueLocator: input.venueLocator,
      radio: fobRadio,
    });

    const dispose = (): void => {
      Radio.unpair(input.signalingRadio, fobRadio);
    };

    return { signal, connection, dispose } satisfies GenericConnectionFob;
  }

  return { signal } satisfies GenericSignalFob;
};
