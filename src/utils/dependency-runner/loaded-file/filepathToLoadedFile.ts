import { readFileSync } from 'fs';
import { type PathAnchor } from '../../file-system/PathAnchor';
import { type LoadedFile } from './LoadedFile';

export type FilepathToLoadedFileInput = {
  pathAnchor: PathAnchor;
  filepath: string;
};

export const filepathToLoadedFile = ({
  pathAnchor,
  filepath,
}: FilepathToLoadedFileInput): LoadedFile => {
  const absoluteFilepath = pathAnchor.toAbsolute(filepath);
  const contents = readFileSync(absoluteFilepath, 'utf8');

  return { filepath, contents };
};
