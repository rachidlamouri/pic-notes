import { AssertionError } from '../errors/AssertionError';
import { isEmptyton } from './isEmptyton';
import { Emptyton } from './ListCardinality';
import { toOmniton } from './toOmniton';

/**
 * Narrows a list to the Emptyton when true. To narrow
 * the false case as well, use isEmptyton.
 */
export const isEmptyList = (list: readonly unknown[]): list is Emptyton => {
  const omniton = toOmniton(list);
  return isEmptyton(omniton);
};

export function assertIsEmptyList(
  list: readonly unknown[],
  contextualReason: string,
): asserts list is Emptyton {
  if (isEmptyList(list)) {
    return;
  }

  throw new AssertionError(
    `Expected list to be empty, but it has ${list.length} items`,
    contextualReason,
  );
}
