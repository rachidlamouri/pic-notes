import type { StarNetworkGuestAdapter } from '../liaison/StarNetworkGuestAdapter';
import type { StarNetworkHostAdapter } from '../liaison/StarNetworkHostAdapter';

export type StarNetworkGuestFactory = () => StarNetworkGuestAdapter;

export type StarNetworkHostFactory = () => StarNetworkHostAdapter;
