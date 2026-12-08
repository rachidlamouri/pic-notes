import { execFileSync } from 'node:child_process';
import { z } from 'zod';
import { CommandName } from '../commands/commandName';
import { MetaSchema, type MetaJson } from '../commands/metaSchema';
import { isList } from '../utils/lists/isList';
import { AssertionError } from '../utils/errors/AssertionError';
import { assertIsGuaranteed } from '../utils/undefined/assertIsGuaranteed';

const NO_DATA = 'NO DATA';
const ALLOWED_COMMAND_NAMES = new Set<string>([
  CommandName.List,
  CommandName.Get,
  CommandName.Search,
]);
const MetaListSchema = z.array(MetaSchema);

export const runCommand = (input: string): MetaJson[] => {
  const [commandName, ...args] = input.trim().split(/\s+/);
  assertIsGuaranteed(commandName, 'split always returns one element');

  if (!ALLOWED_COMMAND_NAMES.has(commandName)) {
    throw new AssertionError(
      'Expected an allowed command name',
      `received "${commandName}"`,
    );
  }

  const output = execFileSync(
    'npx',
    ['ts-node', 'src/index.ts', commandName, ...args, '--json'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  ).trim();

  if (output === NO_DATA) {
    return [];
  }

  const json: unknown = JSON.parse(output);
  const metaList = isList(json) ? json : [json];
  const result = MetaListSchema.parse(metaList);
  return result;
};
