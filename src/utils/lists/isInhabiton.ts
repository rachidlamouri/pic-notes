import { AssertionError } from '../errors/AssertionError';
import { Inhabiton, Omniton } from './ListCardinality';

export const isInhabiton = <TItem>(
  list: Omniton<TItem>,
): list is Inhabiton<TItem> => {
  return list.length >= 1;
};

export function assertIsInhabiton<TItem>(
  list: Omniton<TItem>,
  contextualReason: string,
): asserts list is Inhabiton<TItem> {
  if (isInhabiton(list)) {
    return;
  }

  throw new AssertionError('Expected list to be inhabited', contextualReason);
}
