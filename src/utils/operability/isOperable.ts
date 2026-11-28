import { AssertionError } from '../errors/AssertionError';
import { isSuboperable } from './isSuboperable';

export type Operable<TValue> = Exclude<TValue, null | undefined>;

export const isOperable = <TValue>(
  value: TValue,
): value is Operable<TValue> => {
  return !isSuboperable(value);
};

export function assertIsOperable<TValue>(
  value: TValue,
  contextualReason: string,
): asserts value is Operable<TValue> {
  if (isOperable(value)) {
    return;
  }

  throw new AssertionError('Expected value to be operable', contextualReason);
}
