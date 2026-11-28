import { AssertionError } from '../errors/AssertionError';

export const isString = (value: unknown): value is string => {
  return typeof value === 'string';
};

export function assertIsString(
  value: unknown,
  contextualReason: string,
): asserts value is string {
  if (isString(value)) {
    return;
  }

  throw new AssertionError('Expected value to be a string', contextualReason);
}
