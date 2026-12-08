import { buildHostFobs } from '../party-plan/party';
import { SERVER_PORT } from '../party-plan/partyPorts';
import { buildPartyPlugHostAdapter } from '../utils/networking/party-plug/PartyPlugHostAdapter';
import { AnyRoute, createServerWithRouting } from './route';

export const createHostFob = (routes: AnyRoute[]) => {
  const httpServer = createServerWithRouting(routes);

  return buildHostFobs(
    buildPartyPlugHostAdapter({
      start: (socketIoServer, adapterDelegate) => {
        socketIoServer.attach(httpServer);

        httpServer.once('error', (error) => {
          adapterDelegate.onStartHostingFailed({ reason: error.message });
        });

        httpServer.listen(SERVER_PORT, () => {
          adapterDelegate.onHostingStarted();
        });
      },
      stop: () => {
        httpServer.close();
      },
    }),
  );
};
