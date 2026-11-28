import { AssertionError } from '../errors/AssertionError';
import { Emptyton, Omniton } from './ListCardinality';

export const isEmptyton = <TItem>(list: Omniton<TItem>): list is Emptyton => {
  return list.length === 0;
};

export function assertIsEmptyton<TItem>(
  list: Omniton<TItem>,
  contextualReason: string,
): asserts list is Emptyton {
  if (isEmptyton(list)) {
    return;
  }

  throw new AssertionError(
    `Expected list to be empty, but it has ${list.length} items`,
    contextualReason,
  );
}
