import { buildGuestFobs, HOST_CODE } from '../party-plan/party';
import { buildPartyPlugGuestAdapter } from '../utils/networking/party-plug/PartyPlugGuestAdapter';

const { guestFob } = buildGuestFobs(buildPartyPlugGuestAdapter);

guestFob.system.on.joined(() => {
  console.log('joined');
});

guestFob.system.on.joinFailed(({ reason }) => {
  console.log(`join failed: ${reason}`);
});

guestFob.system.on.left(({ reason }) => {
  console.log(`left: ${reason}`);
});

guestFob.signal.on.host.ping(() => {
  console.log(`ping from host`);
});

guestFob.system.send.join({ hostCode: HOST_CODE, metadata: {} });

document.addEventListener('click', () => {
  guestFob.signal.send.host.ping({});
});
