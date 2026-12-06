import { type PipelineFilename } from './PipelineFilename';

/**
 * A directory. We avoid using the word "directory" so that directories can also
 * be represented as PipelineFile objects with their own PipelineFileLocation
 */
export type PipelineFileLocation = {
  /** Relative to the repo root  */
  filepath: string;
  filename: PipelineFilename;
};
