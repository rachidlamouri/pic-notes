import { AssertionError } from '../errors/AssertionError';

export const isList = (value: unknown): value is unknown[] => {
  return Array.isArray(value);
};

export function assertIsList(
  value: unknown,
  contextualReason: string,
): asserts value is unknown[] {
  if (isList(value)) {
    return;
  }

  throw new AssertionError('Expected value to be a list', contextualReason);
}
