import { AssertionError } from '../errors/AssertionError';
import { isEmptyton } from './isEmptyton';
import { isSingleton } from './isSingleton';
import { Omniton, Subsingleton } from './ListCardinality';

export const isSubsingleton = <TItem>(
  list: Omniton<TItem>,
): list is Subsingleton<TItem> => {
  return isEmptyton(list) || isSingleton(list);
};

export function assertIsSubsingleton<TItem>(
  list: Omniton<TItem>,
  contextualReason: string,
): asserts list is Subsingleton<TItem> {
  if (isSubsingleton(list)) {
    return;
  }

  throw new AssertionError(
    `Expected list to have at most one item, but it has ${list.length} items`,
    contextualReason,
  );
}
