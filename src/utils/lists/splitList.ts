import { type Simplify } from 'type-fest';
import { CustomList } from '../custom-collections/CustomList';
import { CustomMap } from '../custom-collections/CustomMap';
import { type Entry } from '../custom-collections/Entry';
import {
  type AnyPredicate,
  type InferPredicateResult,
} from '../functions/Predicate';
import { assertIsGuaranteed } from '../undefined/assertIsGuaranteed';
import { type Multiton } from './ListCardinality';
import { assertIsEmptyList } from './isEmptyList';

type SplitListProps<
  TItem,
  TPredicateTuple extends Multiton<AnyPredicate<TItem>>,
> = {
  list: readonly TItem[];
  predicates: TPredicateTuple;
};

type ResultItem<TItem> = {
  item: TItem;
  index: number;
};

type ResultSublistItem<
  TItem,
  TPredicate extends AnyPredicate<TItem>,
> = ResultItem<InferPredicateResult<TItem, TPredicate>>;

type SplitListResult<
  TItem,
  TPredicateTuple extends Multiton<AnyPredicate<TItem>>,
> = {
  [TIndex in keyof TPredicateTuple]: Simplify<
    ResultSublistItem<TItem, TPredicateTuple[TIndex]>
  >[];
};

/** Temporary helper predicate until safeSplitList exists. Always returns true */
export const isRemainingListItem = <TItem>(arg: TItem): arg is typeof arg =>
  true;

/**
 * Takes a list, and two or more predicates, and splits the list into sublists by predicate.
 *
 * Throws an error if an item fails to match any predicate.
 */
export const splitList = <
  TItem,
  TPredicateTuple extends Multiton<AnyPredicate<TItem>>,
>({
  list,
  predicates,
}: SplitListProps<TItem, TPredicateTuple>): SplitListResult<
  TItem,
  TPredicateTuple
> => {
  const errorPredicate = (item: TItem): item is TItem => true;

  type TKey = AnyPredicate<TItem>;
  type TSubvalue = ResultSublistItem<TItem, AnyPredicate<TItem>>;
  type TValue = TSubvalue[];
  type Subentry = Entry<TKey, TSubvalue>;

  const allPredicates = [...predicates, errorPredicate];

  const subitemListByPredicate = new CustomMap<TKey, TValue, TSubvalue>({
    initialKeys: allPredicates,
    initialSubentries: list.map((item, index): Subentry => {
      const predicate = allPredicates.find((predicate) => predicate(item));

      assertIsGuaranteed(
        predicate,
        '"errorPredicate" catches all remaining items',
      );

      return [predicate, { item, index }];
    }),
    createValue: CustomList.createList,
    updateValue: CustomList.updateList,
  });

  const subsets = subitemListByPredicate.listValues();
  const result = subsets.slice(0, predicates.length);
  const errors = subsets.at(-1);
  assertIsGuaranteed(errors, 'errorPredicate is always present');

  const errorIndices = errors.map(({ index }) => index).join(', ');
  assertIsEmptyList(
    errors,
    `Items at indices "${errorIndices}" did not match any predicate`,
  );

  return result as SplitListResult<TItem, TPredicateTuple>;
};

export const extractIndex = <TItem>({ index }: ResultItem<TItem>): number =>
  index;
export const extractItem = <TItem>({ item }: ResultItem<TItem>): TItem => item;
