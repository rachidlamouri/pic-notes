import { assertIsOperable } from '../../operability/isOperable';
import { StandardObjectSchema } from '../../zod/StandardObjectSchema';
import {
  StarNetworkGuestAdapter,
  type StarNetworkGuestFactory,
  type StarNetworkGuestJoinInput,
  type StarNetworkGuestSendInput,
} from '../party-planner/liaison/StarNetworkAdapter';
import {
  createSocketIoClientSocket,
  type SocketIoClientSocket,
} from '../socket-io/socketIoClient';
import { SOCKET_IO_MESSAGE_EVENT } from './shared';

export class PartyPlugGuestAdapter extends StarNetworkGuestAdapter {
  #socket: SocketIoClientSocket | null = null;
  #isConnected = false;

  protected onInit(): void {}

  join({ metadata }: StarNetworkGuestJoinInput): void {
    const socket = createSocketIoClientSocket({
      auth: metadata,
      reconnection: false,
    });
    this.#socket = socket;

    socket.on('connect', () => {
      assertIsOperable(
        socket.id,
        'socket.io assigns an id before the connect event fires',
      );

      this.#isConnected = true;
      this.onJoin({ guestId: socket.id });
    });

    socket.on('connect_error', (error) => {
      this.#onFailure(error.message);
    });

    socket.on('disconnect', (reason) => {
      this.#onFailure(reason);
    });

    socket.on(SOCKET_IO_MESSAGE_EVENT, (data: unknown) => {
      const parsed = StandardObjectSchema.parse(data);
      this.onReceive({ data: parsed });
    });
  }

  leave(): void {
    this.#teardown();
    this.onLeave();
  }

  send({ data }: StarNetworkGuestSendInput): void {
    assertIsOperable(
      this.#socket,
      'data can only be sent after the guest starts joining',
    );

    this.#socket.emit(SOCKET_IO_MESSAGE_EVENT, data);
  }

  #onFailure(reason: string): void {
    if (this.#socket === null) {
      return;
    }

    const wasConnected = this.#isConnected;
    this.#teardown();

    if (wasConnected) {
      this.onForcedLeave({ reason });
    } else {
      this.onJoinFailed({ reason });
    }
  }

  #teardown(): void {
    this.#socket?.removeAllListeners();
    this.#socket?.disconnect();
    this.#isConnected = false;
    this.#socket = null;
  }
}

export const buildPartyPlugGuestAdapter: StarNetworkGuestFactory = () => {
  return new PartyPlugGuestAdapter();
};
