import { AssertionError } from '../errors/AssertionError';

export function assertIsInoperable(
  value: never,
  contextualReason: string,
): never {
  throw new AssertionError(
    `Expected code to be unreachable but received ${String(value)}`,
    contextualReason,
  );
}
