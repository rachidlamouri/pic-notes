import { execFileSync } from 'child_process';
import { PathAnchor } from '../file-system/PathAnchor';

const output = execFileSync('git', ['rev-parse', '--show-toplevel'], {
  cwd: __dirname,
  encoding: 'utf8',
});

export const repoAnchor = new PathAnchor({ absoluteFilepath: output.trim() });
