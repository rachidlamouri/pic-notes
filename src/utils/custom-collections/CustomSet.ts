export class CustomSet<TValue> extends Set<TValue> {
  static createSet<TItem>(this: void): CustomSet<TItem> {
    return new CustomSet<TItem>();
  }

  static updateSet<TItem>(
    this: void,
    set: CustomSet<TItem>,
    value: TItem,
  ): undefined {
    set.add(value);
  }

  static deleteValue<TItem>(
    this: void,
    set: CustomSet<TItem>,
    value: TItem,
  ): void {
    set.delete(value);
  }

  addAll(valueList: TValue[]): void {
    valueList.forEach((value) => {
      this.add(value);
    });
  }

  list(): TValue[] {
    return [...this];
  }

  asGeneralized<TGeneric>(): ImmutableGeneralizedList<TValue, TGeneric> {
    return this as unknown as ImmutableGeneralizedList<TValue, TGeneric>;
  }

  get generic(): ImmutableListSet<unknown> {
    return this.asGeneralized<unknown>();
  }

  asImmutable(): ImmutableListSet<TValue> {
    return this as unknown as ImmutableListSet<TValue>;
  }

  map<TMappedValue>(
    callback: (value: TValue) => TMappedValue,
  ): CustomSet<TMappedValue> {
    return new CustomSet<TMappedValue>(this.list().map(callback));
  }

  filter<TNarrowed extends TValue>(
    predicate: (value: TValue) => value is TNarrowed,
  ): CustomSet<TNarrowed> {
    return new CustomSet<TNarrowed>(this.list().filter(predicate));
  }

  every<TNarrowed extends TValue>(
    predicate: (value: TValue) => value is TNarrowed,
  ): this is CustomSet<TNarrowed> {
    return this.list().every(predicate);
  }
}

export type ImmutableListSet<TValue> = {
  list(): TValue[];
  has(value: TValue): boolean;
  add?: never;
  delete?: never;
};

type ImmutableGeneralizedList<TSpecific, TGeneric> = TSpecific extends TGeneric
  ? ImmutableListSet<TGeneric>
  : ImmutableListSet<TSpecific>;
