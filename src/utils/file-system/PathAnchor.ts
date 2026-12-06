import path from 'path';

export type PathAnchorInput = {
  absoluteFilepath: string;
};

export class PathAnchor {
  anchorFilepath: string;

  constructor({ absoluteFilepath }: PathAnchorInput) {
    this.anchorFilepath = absoluteFilepath;
  }

  fromRelative(relativePath: string): string {
    return path.resolve(this.anchorFilepath, relativePath);
  }

  toAbsolute(relativePath: string): string {
    return this.fromRelative(relativePath);
  }

  fromAbsolute(absolutePath: string): string {
    return path.relative(this.anchorFilepath, absolutePath);
  }

  toRelative(absolutePath: string): string {
    return this.fromAbsolute(absolutePath);
  }
}
