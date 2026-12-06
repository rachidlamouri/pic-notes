import { repoAnchor } from '../git/repoAnchor';
import { listTypescriptFilepaths } from '../typescript/listTypescriptFilepaths';
import { type LoadedFile } from './loaded-file/LoadedFile';
import { filepathToLoadedFile } from './loaded-file/filepathToLoadedFile';
import { PipelineFile } from './pipeline-file/PipelineFile';

const config = {
  pathAnchor: repoAnchor,
  typescriptConfigFilepath: 'tsconfig.json',
} as const;

const absoluteFilepaths: string[] = listTypescriptFilepaths({
  absoluteTypescriptConfigFilepath: config.pathAnchor.toAbsolute(
    config.typescriptConfigFilepath,
  ),
});

const filepaths: string[] = absoluteFilepaths.map((absoluteFilepath) => {
  return config.pathAnchor.toRelative(absoluteFilepath);
});

const projectFiles: PipelineFile[] = filepaths.map((filepath) => {
  return PipelineFile.fromFilepath(filepath);
});

const loadedFiles: LoadedFile[] = projectFiles.map((projectFile) => {
  return filepathToLoadedFile({
    pathAnchor: config.pathAnchor,
    filepath: projectFile.filepath,
  });
});
