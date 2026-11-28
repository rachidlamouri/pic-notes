import { GenericPredicate } from '../functions/Predicate';
import { assertIsGuaranteed } from '../undefined/assertIsGuaranteed';
import { assertIsOperableBracketIndex } from '../operability/isOperableBracketIndex';
import { Entry } from './Entry';

export class CustomList<TItem> extends Array<TItem> {
  static get [Symbol.species]() {
    return Array;
  }

  static createList<TItem>(this: void): TItem[] {
    return [];
  }

  static updateList<TItem>(this: void, list: TItem[], item: TItem): undefined {
    list.push(item);
  }

  constructor(items: TItem[]) {
    super();
    this.push(...items);
  }

  listEntries(): Entry<number, TItem>[] {
    return Array.from(this.entries());
  }

  map<TMappedItem>(
    callback: (value: TItem, index: number, array: TItem[]) => TMappedItem,
  ): CustomList<TMappedItem> {
    return new CustomList(super.map(callback));
  }

  slice(...args: Parameters<TItem[]['slice']>): CustomList<TItem> {
    return new CustomList(super.slice(...args));
  }

  assertFind(predicate: GenericPredicate<TItem>, guarantee: string): TItem {
    const item = this.find(predicate);
    assertIsGuaranteed(item, guarantee);

    return item;
  }

  assertFindIndex(
    predicate: GenericPredicate<TItem>,
    guarantee: string,
  ): number {
    const index = this.findIndex(predicate);

    assertIsOperableBracketIndex(index, guarantee);

    return index;
  }
}
