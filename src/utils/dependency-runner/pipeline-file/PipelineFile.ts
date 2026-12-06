import { posix } from 'path';
import { type PipelineFileLocation } from './PipelineFileLocation';
import { PipelineFilename } from './PipelineFilename';

export type PipelineFileInput = {
  filepath: string;
  filename: PipelineFilename;
  location: PipelineFileLocation;
};

/**
 * A file or directory on disk
 */
export class PipelineFile {
  /** Relative to the repo root */
  filepath: string;
  filename: PipelineFilename;
  location: PipelineFileLocation;

  constructor({ filepath, filename, location }: PipelineFileInput) {
    this.filepath = filepath;
    this.filename = filename;
    this.location = location;
  }

  static fromFilepath(filepath: string): PipelineFile {
    const filename = PipelineFilename.fromFilepath(filepath);
    const locationFilepath = posix.dirname(filepath);
    const locationFilename = PipelineFilename.fromFilepath(locationFilepath);

    return new PipelineFile({
      filepath,
      filename,
      location: {
        filepath: locationFilepath,
        filename: locationFilename,
      },
    });
  }
}
