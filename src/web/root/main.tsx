import '@mantine/core/styles.css';
import { createRoot } from 'react-dom/client';
import { buildGuestFobs, HOST_CODE } from '../../party-plan/party';
import { buildPartyPlugGuestAdapter } from '../../utils/networking/party-plug/PartyPlugGuestAdapter';
import { assertIsOperable } from '../../utils/operability/isOperable';
import { App } from '../App';
import { RootProvider } from './RootProvider';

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

const rootElement = document.getElementById('root');
assertIsOperable(rootElement, 'index.html defines the root element');

createRoot(rootElement).render(
  <RootProvider>
    <App />
  </RootProvider>,
);
