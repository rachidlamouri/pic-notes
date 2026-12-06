import { CustomMap } from '../../../custom-collections/CustomMap';
import { GenericSignalName } from '../planner/SignalDefinition';

export type SignalTerminal = {
  routeId: string;
  signalName: string;
  isPerConnection: boolean;
};

class ReceiverTerminalBySignalName extends CustomMap<
  GenericSignalName,
  SignalTerminal
> {}

type AssertGetTerminalInput = {
  routeId: string;
  signalName: string;
  guarantee: string;
};

export class ReceiverTerminalLookup extends CustomMap<
  string,
  ReceiverTerminalBySignalName,
  SignalTerminal
> {
  constructor(receiverTerminals: SignalTerminal[]) {
    super({
      initialSubentries: receiverTerminals.map((terminal) => {
        return [terminal.routeId, terminal] as const;
      }),
      createValue: () => {
        return new ReceiverTerminalBySignalName();
      },
      updateValue: (terminalBySignalName, terminal): undefined => {
        terminalBySignalName.set(terminal.signalName, terminal);
      },
    });
  }

  assertGetTerminal({
    routeId,
    signalName,
    guarantee,
  }: AssertGetTerminalInput): SignalTerminal {
    const terminalBySignalName = this.assertGet(routeId, guarantee);
    const terminal = terminalBySignalName.assertGet(signalName, guarantee);
    return terminal;
  }
}

export type StewardPlan = {
  receiverTerminals: ReceiverTerminalLookup;
  singletonSenderTerminals: SignalTerminal[];
  perConnectionSenderTerminals: SignalTerminal[];
};
