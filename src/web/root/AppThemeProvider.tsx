import type { PropsWithChildren } from 'react';
import { MantineProvider } from '@mantine/core';
import { theme } from './theme';

export const AppThemeProvider = ({ children }: PropsWithChildren) => {
  return (
    <MantineProvider theme={theme} defaultColorScheme="dark">
      {children}
    </MantineProvider>
  );
};
