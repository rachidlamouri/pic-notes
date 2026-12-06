import { CustomList } from '../custom-collections/CustomList';
import { CustomMap } from '../custom-collections/CustomMap';
import { type Entry } from '../custom-collections/Entry';
import { type AnyUnaryFunction } from '../functions/AnyUnaryFunction';
import {
  type AnyGenericPredicate,
  type GenericPredicate,
  type Predicate,
} from '../functions/Predicate';
import { passthrough } from '../functions/passthrough';
import { assertIsGuaranteed } from '../undefined/assertIsGuaranteed';
import { type Multiton } from './ListCardinality';
import { assertIsEmptyList } from './isEmptyList';

export type ItemOrdinal<TItem> = {
  item: TItem;
  index: number;
};

type ConditionalTransform<
  TPredicate extends AnyGenericPredicate,
  TTransform extends AnyUnaryFunction,
> = readonly [TPredicate, TTransform];

type GenericConditionalTransform<TItem> = ConditionalTransform<
  GenericPredicate<TItem>,
  AnyUnaryFunction
>;

type PredicateConfig<TItem> =
  | GenericPredicate<TItem>
  | GenericConditionalTransform<TItem>;

type NarrowedItem<TItem, TPredicate extends GenericPredicate<TItem>> =
  TPredicate extends Predicate<TItem, infer TSubitem> ? TSubitem : TItem;

type ItemOrdinalTransform<
  TItem,
  TPredicate extends GenericPredicate<TItem>,
  TOutput,
> = (ordinal: ItemOrdinal<NarrowedItem<TItem, TPredicate>>) => TOutput;

type GenericItemOrdinalTransform<TItem> = ItemOrdinalTransform<
  TItem,
  GenericPredicate<TItem>,
  unknown
>;

type NormalizedPredicateConfig<
  TPredicate extends AnyGenericPredicate,
  TTransform,
> = {
  predicate: TPredicate;
  transform: TTransform;
};

type PassthroughTransform<
  TItem,
  TPredicate extends GenericPredicate<TItem>,
> = ItemOrdinalTransform<
  TItem,
  TPredicate,
  ItemOrdinal<NarrowedItem<TItem, TPredicate>>
>;

type InferredNormalizedPredicateConfig<TItem, TConfig> =
  TConfig extends ConditionalTransform<
    infer TPredicate extends GenericPredicate<TItem>,
    infer TTransform extends AnyUnaryFunction
  >
    ? TTransform extends ItemOrdinalTransform<TItem, TPredicate, unknown>
      ? NormalizedPredicateConfig<TPredicate, TTransform>
      : never
    : TConfig extends GenericPredicate<TItem>
      ? NormalizedPredicateConfig<TConfig, PassthroughTransform<TItem, TConfig>>
      : never;

type NormalizedPredicateConfigTuple<
  TItem,
  TConfigTuple extends readonly unknown[],
> = {
  [TIndex in keyof TConfigTuple]: InferredNormalizedPredicateConfig<
    TItem,
    TConfigTuple[TIndex]
  >;
};

type AnyNormalizedPredicateConfig = NormalizedPredicateConfig<
  AnyGenericPredicate,
  AnyUnaryFunction
>;

type GenericNormalizedPredicateConfig<TItem> = NormalizedPredicateConfig<
  GenericPredicate<TItem>,
  GenericItemOrdinalTransform<TItem>
>;

type SplitListResult<
  TNormalizedPredicateConfigTuple extends
    readonly AnyNormalizedPredicateConfig[],
> = {
  [TIndex in keyof TNormalizedPredicateConfigTuple]: ReturnType<
    TNormalizedPredicateConfigTuple[TIndex]['transform']
  >[];
};

type ValidatedPredicateConfig<TItem, TConfig> =
  TConfig extends ConditionalTransform<
    infer TPredicate extends GenericPredicate<TItem>,
    AnyUnaryFunction
  >
    ? readonly [TPredicate, ItemOrdinalTransform<TItem, TPredicate, unknown>]
    : TConfig;

type ValidatedPredicateConfigTuple<
  TItem,
  TConfigTuple extends readonly unknown[],
> = {
  [TIndex in keyof TConfigTuple]: ValidatedPredicateConfig<
    TItem,
    TConfigTuple[TIndex]
  >;
};

type SplitListProps<
  TItem,
  TPredicateConfigTuple extends Multiton<PredicateConfig<TItem>>,
> = {
  list: readonly TItem[];
  predicates: ValidatedPredicateConfigTuple<TItem, TPredicateConfigTuple>;
};

/** Temporary helper predicate until safeSplitList exists. Always returns true */
export const isRemainingListItem = <TItem>(arg: TItem): arg is typeof arg =>
  true;

/**
 * Takes a list, and two or more predicates, and splits the list into sublists by predicate.
 * Result items are ordinals preserving the position in the original list.
 * Pass a [predicate, transform] tuple in place of a predicate for an immediate transform.
 *
 * Throws an error if an item fails to match any predicate.
 */
export const splitList = <
  TItem,
  const TPredicateConfigTuple extends Multiton<PredicateConfig<TItem>>,
>({
  list,
  predicates,
}: SplitListProps<TItem, TPredicateConfigTuple>): SplitListResult<
  NormalizedPredicateConfigTuple<TItem, TPredicateConfigTuple>
> => {
  const errorPredicate = () => true;

  type TKey = GenericNormalizedPredicateConfig<TItem>;
  type TSubvalue = ItemOrdinal<TItem>;
  type TValue = TSubvalue[];
  type Subentry = Entry<TKey, TSubvalue>;

  const normalizedConfigs = [...predicates, errorPredicate].map(
    (value): TKey => {
      if (typeof value === 'function') {
        return {
          predicate: value,
          transform: passthrough,
        };
      }

      return {
        predicate: value[0],
        transform: value[1],
      };
    },
  );

  const subitemListByPredicate = new CustomMap<TKey, TValue, TSubvalue>({
    initialKeys: normalizedConfigs,
    initialSubentries: list.map((item, index): Subentry => {
      const predicate = normalizedConfigs.find(({ predicate }) => {
        return predicate(item);
      });

      assertIsGuaranteed(
        predicate,
        '"errorPredicate" catches all remaining items',
      );

      return [predicate, { item, index }];
    }),
    createValue: CustomList.createList,
    updateValue: CustomList.updateList,
  });

  const subsets = subitemListByPredicate.listEntries();
  const sublists = subsets.slice(0, predicates.length);
  const errorEntry = subsets.at(-1);
  assertIsGuaranteed(errorEntry, 'errorPredicate is always present');

  const errorOrdinals = errorEntry[1];
  const errorIndices = errorOrdinals.map(({ index }) => index).join(', ');
  assertIsEmptyList(
    errorOrdinals,
    `Items at indices "${errorIndices}" did not match any predicate`,
  );

  const result = sublists.map(([{ transform }, ordinals]) => {
    return ordinals.map((ordinal) => transform(ordinal));
  });

  return result as SplitListResult<
    NormalizedPredicateConfigTuple<TItem, TPredicateConfigTuple>
  >;
};

export const extractIndex = <TItem>({ index }: ItemOrdinal<TItem>): number =>
  index;
export const extractItem = <TItem>({ item }: ItemOrdinal<TItem>): TItem => item;
