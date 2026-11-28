import { AssertionError } from '../errors/AssertionError';
import { Omniton, Singleton } from './ListCardinality';

export const isSingleton = <TItem>(
  list: Omniton<TItem>,
): list is Singleton<TItem> => {
  return list.length === 1;
};

export function assertIsSingleton<TItem>(
  list: Omniton<TItem>,
  contextualReason: string,
): asserts list is Singleton<TItem> {
  if (isSingleton(list)) {
    return;
  }

  throw new AssertionError(
    `Expected list to have exactly one item, but it has ${list.length} items`,
    contextualReason,
  );
}
