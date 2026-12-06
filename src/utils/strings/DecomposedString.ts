import { AssertionError } from '../errors/AssertionError';

const lowercase = '[a-z]';
const uppercase = '[A-Z]';
const lowerAlphanumeric = '[a-z\\d]';
const upperAlphanumeric = '[A-Z\\d]';

const emptyString = new RegExp('^$');
const kebabCase = new RegExp(
  `^${lowerAlphanumeric}+(-${lowerAlphanumeric}+)*$`,
);
const snakeCase = new RegExp(
  `^${lowerAlphanumeric}+(_${lowerAlphanumeric}+)*$`,
);
const screamingSnakeCase = new RegExp(
  `^${upperAlphanumeric}+(_${upperAlphanumeric}+)*$`,
);
const camelCase = new RegExp(
  `^${lowercase}${lowerAlphanumeric}*(${uppercase}${lowerAlphanumeric}*)*$`,
);
const pascalCase = new RegExp(`^(${uppercase}${lowerAlphanumeric}*)+$`);
const titleCase = new RegExp(
  `^${uppercase}${lowerAlphanumeric}*( ${uppercase}${lowerAlphanumeric}*)*$`,
);
const capitalizedWord = new RegExp(
  `${uppercase}?${lowerAlphanumeric}+|${uppercase}`,
  'g',
);

type StringCase = {
  name: string;
  pattern: RegExp;
  decompose: (text: string) => string[];
};

const stringCases: StringCase[] = [
  {
    name: 'empty',
    pattern: emptyString,
    decompose: () => [],
  },
  {
    name: 'kebab-case',
    pattern: kebabCase,
    decompose: (text) => text.split('-'),
  },
  {
    name: 'snake_case',
    pattern: snakeCase,
    decompose: (text) => text.split('_'),
  },
  // Screaming snake case would be parsed incorrectly by pascal case, so its definition must come first
  {
    name: 'SCREAMING_SNAKE_CASE',
    pattern: screamingSnakeCase,
    decompose: (text) => text.split('_'),
  },
  {
    name: 'camelCase',
    pattern: camelCase,
    decompose: (text) => text.match(capitalizedWord) ?? [],
  },
  {
    name: 'PascalCase',
    pattern: pascalCase,
    decompose: (text) => text.match(capitalizedWord) ?? [],
  },
  {
    name: 'Title Case',
    pattern: titleCase,
    decompose: (text) => text.split(' '),
  },
];

const allCaseNames = stringCases.map((stringCase) => stringCase.name);

export type DecomposedStringInput = {
  parts: string[];
};

export type CaseFormattable = {
  toCamelCase(): string;
  toPascalCase(): string;
  toKebabCase(): string;
  toSnakeCase(): string;
  toScreamingSnakeCase(): string;
  toTitleCase(): string;
};

/**
 * A string split into its component parts depending on the string's case (camel, kebab ..etc)
 */
export class DecomposedString implements CaseFormattable {
  parts: string[];

  constructor({ parts }: DecomposedStringInput) {
    this.parts = parts;
  }

  /**
   * Finds a case parser via regex match. Throws for unsupported formats.
   */
  static parse(text: string): DecomposedString {
    const matchedCase = stringCases.find(({ pattern }) => pattern.test(text));

    if (matchedCase === undefined) {
      throw new AssertionError(
        `Expected text "${text}" to match one of: ${allCaseNames.join(', ')}`,
        `Only a string with a discoverable format can be cleanly parsed`,
      );
    }

    const words = matchedCase.decompose(text);
    const parts = words.map((word) => word.toLowerCase());

    return new DecomposedString({ parts });
  }

  static capitalize = (part: string) => {
    return part.charAt(0).toUpperCase() + part.slice(1);
  };

  toCamelCase(): string {
    return this.parts
      .map((part, index) =>
        index === 0 ? part : DecomposedString.capitalize(part),
      )
      .join('');
  }

  toPascalCase(): string {
    return this.parts.map(DecomposedString.capitalize).join('');
  }

  toKebabCase(): string {
    return this.parts.join('-');
  }

  toSnakeCase(): string {
    return this.parts.join('_');
  }

  toScreamingSnakeCase(): string {
    return this.parts.join('_').toUpperCase();
  }

  toTitleCase(): string {
    return this.parts.map(DecomposedString.capitalize).join(' ');
  }
}
