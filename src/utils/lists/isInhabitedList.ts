import { AssertionError } from '../errors/AssertionError';
import { isInhabiton } from './isInhabiton';
import { Inhabiton } from './ListCardinality';
import { toOmniton } from './toOmniton';

/**
 * Narrows a list to an inhabiton when true. To narrow
 * the false case as well, use isInhabiton.
 */
export const isInhabitedList = <TItem>(
  list: readonly TItem[],
): list is Inhabiton<TItem> => {
  const omniton = toOmniton(list);
  return isInhabiton(omniton);
};

export function assertIsInhabitedList<TItem>(
  list: readonly TItem[],
  contextualReason: string,
): asserts list is Inhabiton<TItem> {
  if (isInhabitedList(list)) {
    return;
  }

  throw new AssertionError('Expected list to be inhabited', contextualReason);
}
