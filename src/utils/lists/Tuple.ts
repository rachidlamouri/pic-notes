export type Tuple<TItem> = readonly TItem[];

export type GenericTuple = Tuple<unknown>;

type BuildNTuple<
  TLength extends number,
  TItem,
  TAccumulator extends readonly TItem[] = [],
> = TAccumulator['length'] extends TLength
  ? TAccumulator
  : BuildNTuple<TLength, TItem, readonly [TItem, ...TAccumulator]>;

export type NTuple<
  TLength extends 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9,
  TItem,
> = BuildNTuple<TLength, TItem>;

export type AssociatedTuple<TTuple extends GenericTuple, TAssociatedItem> = {
  [TIndex in keyof TTuple]: TAssociatedItem;
};
