export type Predicate<TValue, TNarrowedValue extends TValue> = (
  value: TValue,
) => value is TNarrowedValue;

export type AnyPredicate<TValue> = Predicate<TValue, any>;

export type InferPredicateResult<
  TValue,
  TPredicate extends AnyPredicate<TValue>,
> =
  TPredicate extends Predicate<TValue, infer TNarrowedValue>
    ? TNarrowedValue
    : never;

export type GenericPredicate<TValue> = (value: TValue) => boolean;

export type AnyGenericPredicate = GenericPredicate<any>;
