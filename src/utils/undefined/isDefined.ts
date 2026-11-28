import { AssertionError } from '../errors/AssertionError';

export const isDefined = <TValue>(
  value: TValue | undefined,
): value is TValue => {
  return value !== undefined;
};

export function assertIsDefined<TValue>(
  value: TValue,
  contextualReason: string,
): asserts value is Exclude<TValue, undefined> {
  if (isDefined(value)) {
    return;
  }

  throw new AssertionError(
    'Expected value to not be undefined',
    contextualReason,
  );
}
