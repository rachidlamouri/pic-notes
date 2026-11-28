import { AssertionError } from '../errors/AssertionError';
import { Multiton, Omniton } from './ListCardinality';

export const isMultiton = <TItem>(
  list: Omniton<TItem>,
): list is Multiton<TItem> => {
  return list.length >= 2;
};

export function assertIsMultiton<TItem>(
  list: Omniton<TItem>,
  contextualReason: string,
): asserts list is Multiton<TItem> {
  if (isMultiton(list)) {
    return;
  }

  throw new AssertionError(
    `Expected list to have more than one item, but it has ${list.length} items`,
    contextualReason,
  );
}
