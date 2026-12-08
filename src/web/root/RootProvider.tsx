import type { PropsWithChildren } from 'react';
import { FocusedPictureProvider } from '../picture-metadata/FocusedPictureProvider';
import { PictureMetadataProvider } from '../picture-metadata/PictureMetadataProvider';
import { AppThemeProvider } from './AppThemeProvider';

export const RootProvider = ({ children }: PropsWithChildren) => {
  return (
    <AppThemeProvider>
      <PictureMetadataProvider>
        <FocusedPictureProvider>{children}</FocusedPictureProvider>
      </PictureMetadataProvider>
    </AppThemeProvider>
  );
};
