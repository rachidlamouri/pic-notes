import { AppShell, Group, Text } from '@mantine/core';

export const App = () => {
  return (
    <AppShell header={{ height: 56 }}>
      <AppShell.Header>
        <Group h="100%" px="md">
          <Text fw={700} size="lg">
            Pic Notes
          </Text>
        </Group>
      </AppShell.Header>
      <AppShell.Main h="100dvh" />
    </AppShell>
  );
};
