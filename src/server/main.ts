import { createServer } from 'node:http';
import { buildHostFobs, HOST_CODE } from '../party-plan/party';
import { SERVER_PORT } from '../party-plan/partyPorts';
import { buildPartyPlugHostAdapter } from '../utils/networking/party-plug/PartyPlugHostAdapter';

const httpServer = createServer();

const { hostFob } = buildHostFobs(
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

hostFob.system.on.hostingStarted(() => {
  console.log(`hosting on port ${SERVER_PORT}`);
});

hostFob.system.on.startHostingFailed(({ reason }) => {
  console.log(`start hosting failed: ${reason}`);
});

hostFob.system.on.guestJoined(({ guestId }) => {
  console.log(`guest joined: ${guestId}`);
});

hostFob.system.on.guestLeft(({ guestId }) => {
  console.log(`guest left: ${guestId}`);
});

hostFob.signal.on.guest.ping(() => {
  console.log('ping from guest');
  hostFob.signal.send.guest.ping({});
});

hostFob.system.send.startHosting({ hostCode: HOST_CODE });
