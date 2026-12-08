import { AppShell, Box, ScrollArea, Text } from '@mantine/core';
import { CommandInput } from './command-bar/CommandInput';
import { FocusedPicture } from './picture-metadata/FocusedPicture';
import { PictureNav } from './picture-metadata/PictureNav';
import { usePictureMetadata } from './picture-metadata/PictureMetadataContext';

export const App = () => {
  const { metaList, runCommand } = usePictureMetadata();
  const resultCountLabel =
    metaList.length === 1 ? '1 result' : `${metaList.length} results`;

  return (
    <AppShell header={{ height: 56 }} navbar={{ width: 360, breakpoint: 'sm' }}>
      <AppShell.Header>
        <Box
          h="100%"
          px="md"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr minmax(480px, 720px) 1fr',
            alignItems: 'center',
            columnGap: 16,
          }}
        >
          <Text fw={700} size="lg">
            Pic Notes
          </Text>
          <CommandInput onSubmit={runCommand} />
        </Box>
      </AppShell.Header>
      <AppShell.Navbar>
        <AppShell.Section p="xs">
          <Text size="sm" c="dimmed" ta="right">
            {resultCountLabel}
          </Text>
        </AppShell.Section>
        <AppShell.Section grow component={ScrollArea} scrollbars="y">
          <PictureNav />
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main h="100dvh">
        <Box p="xs">
          <FocusedPicture />
        </Box>
      </AppShell.Main>
    </AppShell>
  );
};
