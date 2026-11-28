import { OptionConfig } from './optionConfig';
import { ParseableType } from './parseableType';
import { isRemainingListItem, splitList } from '../utils/lists/splitList';

export type CategorizedArgOption = {
  name: string;
  variables: string[];
};

export type CategorizedArgs = {
  positionals: string[];
  options: CategorizedArgOption[];
};

export const categorizeArgs = (
  optionConfigMap: Map<OptionConfig['name'], OptionConfig>,
  args: string[],
): CategorizedArgs => {
  const [indexedOptionArgs] = splitList({
    list: args,
    predicates: [
      (arg): arg is string => arg.startsWith('--'),
      isRemainingListItem,
    ],
  });

  const exclusivePositionalEndIndex =
    indexedOptionArgs[0]?.index ?? args.length;
  const initialPositionals = args.slice(0, exclusivePositionalEndIndex);

  const options = indexedOptionArgs.map((indexedOption, subsetIndex) => {
    const optionArg = indexedOption.item;
    const nextOptionArg = indexedOptionArgs[subsetIndex + 1];
    const exclusiveStartIndex = indexedOption.index;
    const exclusiveEndIndex = nextOptionArg?.index ?? args.length;

    const optionName = optionArg.replace(/^--?/, '');
    const variables = args.slice(exclusiveStartIndex + 1, exclusiveEndIndex);

    return {
      name: optionName,
      variables,
    } satisfies CategorizedArgOption;
  });

  const scatteredBooleanPositionals = options
    .filter((option) => {
      const optionConfig = optionConfigMap.get(option.name);
      return optionConfig?.type === ParseableType.Boolean;
    })
    .flatMap((option) => option.variables);

  return {
    positionals: [...initialPositionals, ...scatteredBooleanPositionals],
    options,
  };
};
