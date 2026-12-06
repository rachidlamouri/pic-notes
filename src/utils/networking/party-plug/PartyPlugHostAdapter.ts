import { CustomMap } from '../../custom-collections/CustomMap';
import { StandardObjectSchema } from '../../zod/StandardObjectSchema';
import {
  StarNetworkHostAdapter,
  type StarNetworkHostFactory,
  type StarNetworkHostRemoveGuestInput,
  type StarNetworkHostSendToGuestInput,
} from '../party-planner/liaison/StarNetworkAdapter';
import type {
  OnHostingForcefullyStoppedInput,
  OnStartHostingFailedInput,
} from '../party-planner/liaison/StarNetworkHostAdapter';
import { SocketIoServer, type SocketIoSocket } from '../socket-io/socketIo';
import { SOCKET_IO_MESSAGE_EVENT } from './shared';

export type PartyPlugAdapterDelegate = Pick<
  PartyPlugHostAdapter,
  'onHostingStarted' | 'onStartHostingFailed' | 'onHostingForcefullyStopped'
>;

export type PartyPlugAppDelegate = {
  start: (
    socketIoServer: SocketIoServer,
    adapterDelegate: PartyPlugAdapterDelegate,
  ) => void;
  stop: () => void;
};

export class PartyPlugHostAdapter
  extends StarNetworkHostAdapter
  implements PartyPlugAdapterDelegate
{
  readonly #appDelegate: PartyPlugAppDelegate;
  #socketIoServer: SocketIoServer | null = null;
  readonly #socketByGuestId = new CustomMap<string, SocketIoSocket>();

  constructor(appDelegate: PartyPlugAppDelegate) {
    super();

    this.#appDelegate = appDelegate;
  }

  protected onInit(): void {}

  startHosting(): void {
    const socketIoServer = new SocketIoServer();
    this.#socketIoServer = socketIoServer;

    socketIoServer.on('connection', (socket) => {
      this.#onConnection(socket);
    });

    this.#appDelegate.start(socketIoServer, this);
  }

  stopHosting(): void {
    this.#teardown();
    this.#appDelegate.stop();
    this.onHostingStopped();
  }

  removeGuest({ guestId }: StarNetworkHostRemoveGuestInput): void {
    const socket = this.#socketByGuestId.get(guestId);

    socket?.disconnect(true);
  }

  sendToGuest({ guestId, data }: StarNetworkHostSendToGuestInput): void {
    const socket = this.#socketByGuestId.assertGet(
      guestId,
      'data can only be sent after a guest connects',
    );

    socket.emit(SOCKET_IO_MESSAGE_EVENT, data);
  }

  public onHostingStarted(): void {
    super.onHostingStarted();
  }

  public onStartHostingFailed(input: OnStartHostingFailedInput): void {
    this.#teardown();
    super.onStartHostingFailed(input);
  }

  public onHostingForcefullyStopped(
    input: OnHostingForcefullyStoppedInput,
  ): void {
    this.#teardown();
    super.onHostingForcefullyStopped(input);
  }

  #onConnection(socket: SocketIoSocket): void {
    const guestId = socket.id;
    const metadata = StandardObjectSchema.parse(socket.handshake.auth);

    this.#socketByGuestId.set(guestId, socket);

    socket.on(SOCKET_IO_MESSAGE_EVENT, (data: unknown) => {
      const parsed = StandardObjectSchema.parse(data);
      this.onReceive({ guestId, data: parsed });
    });

    socket.on('disconnect', () => {
      const wasConnected = this.#socketByGuestId.delete(guestId);

      if (wasConnected) {
        this.onGuestLeft({ guestId });
      }
    });

    this.onGuestJoined({ guestId, metadata });
  }

  #teardown(): void {
    this.#socketByGuestId.listValues().forEach((socket) => {
      socket.disconnect(true);
    });
    this.#socketIoServer?.removeAllListeners();
    this.#socketByGuestId.clear();
    this.#socketIoServer = null;
  }
}

export const buildPartyPlugHostAdapter = (
  appDelegate: PartyPlugAppDelegate,
): StarNetworkHostFactory => {
  return () => new PartyPlugHostAdapter(appDelegate);
};
