import { execFileSync } from 'node:child_process';
import { MetaSchema, type MetaId, type MetaJson } from '../commands/metaSchema';

export const getPicture = (id: MetaId): MetaJson | undefined => {
  let output: string;
  try {
    output = execFileSync(
      'npx',
      ['ts-node', 'src/index.ts', 'get', id, '--json'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
  } catch {
    return undefined;
  }

  return MetaSchema.parse(JSON.parse(output));
};
