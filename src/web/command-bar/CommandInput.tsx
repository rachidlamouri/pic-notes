import { useMemo, useState } from 'react';
import { Box, Group, useMantineTheme } from '@mantine/core';
import { IconPrompt } from '@tabler/icons-react';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { commandHighlighting, commandTokenTags } from './commandHighlight';
import { commandTokenizer } from './commandTokenizer';

type CommandInputProps = {
  onSubmit: (input: string) => void;
};

const commandLanguage = StreamLanguage.define({
  ...commandTokenizer,
  tokenTable: commandTokenTags,
});

export const CommandInput = ({ onSubmit }: CommandInputProps) => {
  const theme = useMantineTheme();
  const [isFocused, setIsFocused] = useState(false);

  const extensions = useMemo(() => {
    return [
      commandLanguage,
      commandHighlighting,
      EditorView.theme(
        {
          '&': { backgroundColor: 'transparent' },
          '&.cm-focused': { outline: 'none' },
          '& .cm-selectionBackground': { background: '#5294E040' },
          '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground':
            { background: '#5294E073' },
        },
        { dark: true },
      ),
      EditorState.transactionFilter.of((transaction) => {
        return transaction.newDoc.lines > 1 ? [] : transaction;
      }),
      Prec.highest(
        keymap.of([
          {
            key: 'Enter',
            run: (view) => {
              onSubmit(view.state.doc.toString());
              return true;
            },
          },
        ]),
      ),
    ];
  }, [onSubmit]);

  return (
    <Group
      gap={0}
      wrap="nowrap"
      pr={0}
      onFocus={() => {
        setIsFocused(true);
      }}
      onBlur={() => {
        setIsFocused(false);
      }}
      style={{
        border: `1px solid ${isFocused ? theme.colors.gray[5] : theme.colors.dark[4]}`,
        borderRadius: theme.radius.sm,
        backgroundColor: theme.colors.dark[6],
        overflow: 'hidden',
      }}
    >
      <Box
        px="xs"
        style={{
          display: 'flex',
          alignItems: 'center',
          alignSelf: 'stretch',
          backgroundColor: theme.colors.dark[7],
        }}
      >
        <IconPrompt size={20} />
      </Box>
      <Box flex={1} miw={0}>
        <CodeMirror
          theme="none"
          placeholder="list 10"
          extensions={extensions}
          basicSetup={{
            lineNumbers: false,
            foldGutter: false,
            highlightActiveLine: false,
            highlightActiveLineGutter: false,
            autocompletion: false,
          }}
        />
      </Box>
    </Group>
  );
};
