import { AssociatedTuple, GenericTuple } from './Tuple';

export const mapTuple = <TInputTuple extends GenericTuple, TOutputItem>(
  list: TInputTuple,
  mapper: (
    item: TInputTuple[number],
    index: number,
    list: TInputTuple,
  ) => TOutputItem,
): AssociatedTuple<TInputTuple, TOutputItem> => {
  const result = list.map((item, index) => {
    return mapper(item, index, list);
  }) satisfies TOutputItem[];

  return result as AssociatedTuple<TInputTuple, TOutputItem>;
};
