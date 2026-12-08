import { ParseableType } from '../../parse-args/parseableType';
import { parseArgs } from '../../parse-args/parseArgs';
import { assertIsGuaranteed } from '../../utils/undefined/assertIsGuaranteed';
import { Command } from '../command';
import { CommandName } from '../commandName';
import { printMeta, printNoData } from '../print';
import { withExit } from '../withExit';

export class Get extends Command<CommandName.Get> {
  name = CommandName.Get as const;
  description =
    "Prints either the latest picture's metadata or the metadata for the given id";
  examples = ['--latest', '<id>', '--json --latest', '--json <id>'];

  run(commandArgs: string[]): void {
    const {
      positionals: [inputId],
      options: { latest, json: printsJson },
    } = parseArgs({
      args: commandArgs,
      positionals: [
        {
          type: ParseableType.String,
        },
      ],
      options: [
        {
          name: 'latest',
          type: ParseableType.Boolean,
        },
        {
          name: 'json',
          type: ParseableType.Boolean,
        },
      ],
    });

    if ((latest && inputId !== undefined) || (!latest && !inputId)) {
      console.log('Must provide exactly one of "--latest" or <id>');
      withExit(1, this.printUsage.bind(this));
    }

    let id: string;
    if (latest && inputId === undefined) {
      const potentialId = this.picturesManager.lastPicture?.id;

      if (!potentialId) {
        withExit(0, printNoData);
      }

      id = potentialId;
    } else {
      assertIsGuaranteed(inputId, '--latest XOR <id> is validated above');
      id = Command.parseInputId(inputId);
    }

    const meta = this.metadataManager.getMetaById(id);
    withExit(0, printMeta, meta, undefined, undefined, undefined, printsJson);
  }
}
