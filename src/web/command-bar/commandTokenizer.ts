import type { StreamParser } from '@codemirror/language';
import { isIdParseable } from '../../commands/isIdParseable';
import { assertIsOperable } from '../../utils/operability/isOperable';

const KEBAB = /[0-9a-zA-Z?]+(-[0-9a-zA-Z?]+)*-?/;
const OPTION = /--[0-9a-zA-Z]+(-[0-9a-zA-Z]+)*/;
const DELIMITER = /:[=^~+-]?/;
const OPERATOR = />>|[\^+*#!-]/;
const BRACKET = /[()]/;
const WORD = /\S+/;
const NUMBER = /^\d+$/;

export enum CommandTokenType {
  CommandName = 'commandName',
  Option = 'option',
  Id = 'id',
  Number = 'number',
  TagName = 'tagName',
  TagValue = 'tagValue',
  Operator = 'operator',
  Bracket = 'bracket',
  SquareBracket = 'squareBracket',
  Invalid = 'invalid',
}

enum ValueParserMode {
  None = 'None',
  Single = 'Single',
  List = 'List',
}

type TokenizerState = {
  hasCommandName: boolean;
  valueParserMode: ValueParserMode;
};

export const commandTokenizer: StreamParser<TokenizerState> = {
  name: 'command',
  startState: () => {
    return { hasCommandName: false, valueParserMode: ValueParserMode.None };
  },
  token: (stream, state) => {
    if (stream.eatSpace()) {
      if (state.valueParserMode === ValueParserMode.Single) {
        state.valueParserMode = ValueParserMode.None;
      }

      return null;
    }

    if (!state.hasCommandName) {
      stream.match(WORD);
      state.hasCommandName = true;
      return CommandTokenType.CommandName;
    }

    if (stream.match(OPTION)) {
      return CommandTokenType.Option;
    }

    if (state.valueParserMode === ValueParserMode.List) {
      if (stream.match(']')) {
        state.valueParserMode = ValueParserMode.None;
        return CommandTokenType.SquareBracket;
      }

      if (stream.match(KEBAB)) {
        return CommandTokenType.TagValue;
      }

      stream.next();
      return CommandTokenType.Invalid;
    }

    if (stream.match('[')) {
      state.valueParserMode =
        state.valueParserMode === ValueParserMode.Single
          ? ValueParserMode.List
          : ValueParserMode.None;
      return CommandTokenType.SquareBracket;
    }

    if (stream.match(']')) {
      return CommandTokenType.SquareBracket;
    }

    if (stream.match(BRACKET)) {
      return CommandTokenType.Bracket;
    }

    if (state.valueParserMode === ValueParserMode.Single) {
      if (stream.match(KEBAB)) {
        state.valueParserMode = ValueParserMode.None;
        return CommandTokenType.TagValue;
      }
    }

    const wordMatch = stream.string.slice(stream.pos).match(WORD);
    assertIsOperable(wordMatch, 'eatSpace leaves the stream on a word');
    const [word] = wordMatch;

    if (isIdParseable(word)) {
      stream.match(WORD);
      return CommandTokenType.Id;
    }

    if (NUMBER.test(word)) {
      stream.match(WORD);
      return CommandTokenType.Number;
    }

    if (stream.match(DELIMITER)) {
      state.valueParserMode = ValueParserMode.Single;
      return CommandTokenType.Operator;
    }

    if (stream.match(OPERATOR)) {
      return CommandTokenType.Operator;
    }

    if (stream.match(KEBAB)) {
      return CommandTokenType.TagName;
    }

    stream.next();
    return CommandTokenType.Invalid;
  },
};
