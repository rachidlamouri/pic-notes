import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Tag } from '@lezer/highlight';
import { CommandTokenType } from './commandTokenizer';

const BLUE = '#5294E0';
const OLIVE = '#849324';
const ORANGE = '#DF8F49';
const RED = '#DB575B';
const CRIMSON = '#D90368';
const TEAL = '#53B6C6';
const LAVENDER = '#A57CDE';
const LIGHT_GRAY = '#B0B8C4';

export const commandTokenTags = {
  [CommandTokenType.CommandName]: Tag.define(),
  [CommandTokenType.Option]: Tag.define(),
  [CommandTokenType.Id]: Tag.define(),
  [CommandTokenType.Number]: Tag.define(),
  [CommandTokenType.TagName]: Tag.define(),
  [CommandTokenType.TagValue]: Tag.define(),
  [CommandTokenType.Operator]: Tag.define(),
  [CommandTokenType.Bracket]: Tag.define(),
  [CommandTokenType.SquareBracket]: Tag.define(),
  [CommandTokenType.Invalid]: Tag.define(),
} satisfies Record<CommandTokenType, Tag>;

const commandHighlightStyle = HighlightStyle.define([
  {
    tag: commandTokenTags[CommandTokenType.CommandName],
    color: RED,
    fontWeight: 'bold',
  },
  {
    tag: commandTokenTags[CommandTokenType.Option],
    color: BLUE,
    fontStyle: 'italic',
  },
  { tag: commandTokenTags[CommandTokenType.Id], color: LAVENDER },
  { tag: commandTokenTags[CommandTokenType.Number], color: ORANGE },
  { tag: commandTokenTags[CommandTokenType.TagName], color: OLIVE },
  { tag: commandTokenTags[CommandTokenType.TagValue], color: TEAL },
  { tag: commandTokenTags[CommandTokenType.Operator], color: LIGHT_GRAY },
  { tag: commandTokenTags[CommandTokenType.Bracket], color: LIGHT_GRAY },
  { tag: commandTokenTags[CommandTokenType.SquareBracket], color: OLIVE },
  {
    tag: commandTokenTags[CommandTokenType.Invalid],
    color: CRIMSON,
    textDecoration: 'underline wavy',
  },
]);

export const commandHighlighting = syntaxHighlighting(commandHighlightStyle);
