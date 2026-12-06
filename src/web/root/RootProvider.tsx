import type { PropsWithChildren } from 'react';
import { AppThemeProvider } from './AppThemeProvider';

export const RootProvider = ({ children }: PropsWithChildren) => {
  return <AppThemeProvider>{children}</AppThemeProvider>;
};
