import { type Predicate } from '../functions/Predicate';
import { assertIsGuaranteed } from '../undefined/assertIsGuaranteed';
import { assertIsDefined, isDefined } from '../undefined/isDefined';
import { type Tuple } from '../lists/Tuple';
import { type Entry } from './Entry';
import { isInhabitedList } from '../lists/isInhabitedList';
import { withFallback, withLazyFallback } from '../undefined/withFallback';

export type CustomMapInput<TKey, TValue, TSubvalue> = {
  initialKeys?: Tuple<TKey>;
  initialEntries?: Tuple<Entry<TKey, TValue>>;
  initialSubentries?: Tuple<Entry<TKey, TSubvalue>>;
  createValue?: (key: TKey) => TValue;
  updateValue?: (
    value: TValue,
    subvalue: TSubvalue,
    map: CustomMap<TKey, TValue, TSubvalue>,
  ) => TValue | undefined;
  removeSubvalue?: (value: TValue, subvalue: TSubvalue) => void;
  flattenValue?: (value: TValue) => TSubvalue[];
  serializeKey?: (key: TKey) => string;
  assertGetGuarantee?: string;
};

export class CustomMap<TKey, TValue, TSubvalue = never> extends Map<
  TKey,
  TValue
> {
  createValue?: (key: TKey) => TValue;
  updateValue?: (
    value: TValue,
    subvalue: TSubvalue,
    map: CustomMap<TKey, TValue, TSubvalue>,
  ) => TValue | undefined;
  removeSubvalue?: (value: TValue, subvalue: TSubvalue) => void;
  flattenValue?: (value: TValue) => TSubvalue[];
  serializeKey: (key: TKey) => string;
  assertGetGuarantee?: string;

  constructor({
    initialKeys = [],
    initialEntries = [],
    initialSubentries = [],
    createValue,
    updateValue,
    flattenValue,
    serializeKey,
    removeSubvalue,
    assertGetGuarantee,
  }: CustomMapInput<TKey, TValue, TSubvalue> = {}) {
    super();
    this.createValue = createValue;
    this.updateValue = updateValue;
    this.removeSubvalue = removeSubvalue;
    this.flattenValue = flattenValue;
    this.serializeKey =
      serializeKey ??
      ((key: TKey) => {
        if (typeof key === 'string') {
          return key;
        }

        throw new Error(
          'Default options.serializeKey requires keys to be strings',
        );
      });
    this.assertGetGuarantee = assertGetGuarantee;

    if (isInhabitedList(initialKeys)) {
      assertIsDefined(
        createValue,
        'CustomMap requires options.createValue when initialKeys is provided',
      );

      initialKeys.forEach((key) => {
        this.set(key, createValue(key));
      });
    }

    initialEntries.forEach(([key, value]) => {
      this.set(key, value);
    });

    if (isInhabitedList(initialSubentries)) {
      assertIsDefined(
        this.updateValue,
        'CustomMap requires options.updateValue when initialSubentries is provided',
      );

      initialSubentries.forEach(([key, subvalue]) => {
        this.setSubvalue(key, subvalue);
      });
    }
  }

  persistentGet(key: TKey, newValue?: TValue): TValue {
    const createValue = isDefined(newValue) ? () => newValue : this.createValue;

    assertIsDefined(
      createValue,
      'CustomMap requires options.createValue to use persistentGet without an explicit new value',
    );

    const possibleValue = this.get(key);
    const value = isDefined(possibleValue) ? possibleValue : createValue(key);

    this.set(key, value);

    return value;
  }

  ensureKey(key: TKey): void {
    assertIsDefined(
      this.createValue,
      'CustomMap requires options.createValue to use ensureKey',
    );

    const value = this.ephemeralGet(key);
    this.set(key, value);
  }

  ephemeralGet(key: TKey): TValue {
    assertIsDefined(
      this.createValue,
      'CustomMap requires options.createValue to use ephemeralGet',
    );

    const createValue = this.createValue;
    const value = withLazyFallback(this.get(key), () => createValue(key));

    return value;
  }

  assertGet(key: TKey, guarantee = this.assertGetGuarantee): TValue {
    assertIsDefined(guarantee, 'A guarantee must be provided');

    const value = this.get(key);
    assertIsGuaranteed(value, guarantee);
    return value;
  }

  setValues(entries: (readonly [TKey, TValue])[]): void {
    entries.forEach(([key, value]) => {
      this.set(key, value);
    });
  }

  setSubvalue(key: TKey, subvalue: TSubvalue): void {
    assertIsDefined(
      this.updateValue,
      'CustomMap requires options.updateValue to use setSubvalue',
    );

    const value = this.persistentGet(key);
    const nextValue = withFallback(
      this.updateValue(value, subvalue, this),
      value,
    );
    this.set(key, nextValue);
  }

  deleteSubvalue(key: TKey, subvalue: TSubvalue): void {
    assertIsDefined(
      this.removeSubvalue,
      'CustomMap requires options.removeSubvalue to use deleteSubvalue',
    );

    const value = this.get(key);
    if (isDefined(value)) {
      this.removeSubvalue(value, subvalue);
    }
  }

  castIfEveryValue<TNarrowed extends TValue>(
    predicate: Predicate<TValue, TNarrowed>,
  ): CustomMap<TKey, TNarrowed, TSubvalue> | null {
    if (this.listValues().every(predicate)) {
      return this as unknown as CustomMap<TKey, TNarrowed, TSubvalue>;
    }

    return null;
  }

  listKeys(): TKey[] {
    return [...this.keys()];
  }

  listValues(): TValue[] {
    return [...this.values()];
  }

  listEntries(): [TKey, TValue][] {
    return [...this.entries()];
  }

  listSubentries(): [TKey, TSubvalue, number, TValue][] {
    const flattenValue = this.flattenValue;

    assertIsDefined(
      flattenValue,
      'CustomMap requires options.flattenValue to use listSubentries',
    );

    const result = this.listEntries().flatMap(([key, value]) => {
      return flattenValue(value).map(
        (subvalue, index): [TKey, TSubvalue, number, TValue] => {
          return [key, subvalue, index, value];
        },
      );
    });

    return result;
  }

  listSubvalues(): TSubvalue[] {
    const flattenValue = this.flattenValue;

    assertIsDefined(
      flattenValue,
      'CustomMap requires options.flattenValue to use listSubvalues',
    );

    const result = this.listValues().flatMap((value) => {
      return flattenValue(value);
    });

    return result;
  }

  static createValue<TKey, TValue, TSubvalue>(
    this: void,
  ): CustomMap<TKey, TValue, TSubvalue> {
    return new CustomMap();
  }

  shallowClone(): CustomMap<TKey, TValue, TSubvalue> {
    const result = new CustomMap<TKey, TValue, TSubvalue>({
      initialEntries: this.listEntries(),
      createValue: this.createValue,
      updateValue: this.updateValue,
      removeSubvalue: this.removeSubvalue,
      flattenValue: this.flattenValue,
      assertGetGuarantee: this.assertGetGuarantee,
    });

    return result;
  }

  toObject<TTransformedValue>(
    transformValue: (value: TValue) => TTransformedValue,
  ): Record<string, TTransformedValue> {
    const entries = this.listEntries().map(([key, value]) => {
      const serializedKey = this.serializeKey(key);
      const transformedValue = transformValue(value);
      return [serializedKey, transformedValue];
    });

    const result: Record<string, TTransformedValue> =
      Object.fromEntries(entries);
    return result;
  }
}
