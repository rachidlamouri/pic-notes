import { posix } from 'path';
import {
  type CaseFormattable,
  DecomposedString,
} from '../../strings/DecomposedString';
import { assertIsInhabitedList } from '../../lists/isInhabitedList';

const EXTENSION_DELIMITER = '.';

export type PipelineFilenameInput = {
  original: string;
  displayName: DecomposedString;
  extension: string;
};

/**
 * The name of a file or directory. The extension is after the display name
 * which includes the dot.
 */
export class PipelineFilename implements CaseFormattable {
  original: string;
  displayName: DecomposedString;
  extension: string;

  constructor({ original, displayName, extension }: PipelineFilenameInput) {
    this.original = original;
    this.displayName = displayName;
    this.extension = extension;
  }

  static fromFilepath(filepath: string): PipelineFilename {
    const basename = posix.basename(filepath);

    const basenameParts = basename.split(EXTENSION_DELIMITER);
    assertIsInhabitedList(
      basenameParts,
      'split always returns at least one string',
    );

    const [displayNameText, ...extensionParts] = basenameParts;

    const displayName = DecomposedString.parse(displayNameText);
    const extension = extensionParts
      .map((part) => `${EXTENSION_DELIMITER}${part}`)
      .join('');

    return new PipelineFilename({
      original: basename,
      displayName,
      extension,
    });
  }

  toCamelCase(): string {
    return this.displayName.toCamelCase() + this.extension;
  }

  toPascalCase(): string {
    return this.displayName.toPascalCase() + this.extension;
  }

  toKebabCase(): string {
    return this.displayName.toKebabCase() + this.extension;
  }

  toSnakeCase(): string {
    return this.displayName.toSnakeCase() + this.extension;
  }

  toScreamingSnakeCase(): string {
    return this.displayName.toScreamingSnakeCase() + this.extension;
  }

  toTitleCase(): string {
    return this.displayName.toTitleCase() + this.extension;
  }
}
