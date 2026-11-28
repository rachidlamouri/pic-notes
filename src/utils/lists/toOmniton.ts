import { Omniton } from './ListCardinality';

/** Every list is an omniton. An omniton has a narrowable cardinality. */
export const toOmniton = <TItem>(list: readonly TItem[]): Omniton<TItem> => {
  return list as Omniton<TItem>;
};
