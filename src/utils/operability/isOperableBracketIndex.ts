import { AssertionError } from '../errors/AssertionError';
import { isSuboperableBracketIndex } from './isSuboperableBracketIndex';

export const isOperableBracketIndex = (index: number): boolean => {
  return !isSuboperableBracketIndex(index);
};

export function assertIsOperableBracketIndex(
  index: number,
  contextualReason: string,
): void {
  if (isOperableBracketIndex(index)) {
    return;
  }

  throw new AssertionError(
    'Expected index to be operable for bracket access',
    contextualReason,
  );
}
