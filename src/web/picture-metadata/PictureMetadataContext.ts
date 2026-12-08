import { createContext, useContext } from 'react';
import type { Meta } from '../../commands/meta';
import { DefaultContextError } from '../../utils/errors/DefaultContextError';

export type PictureMetadataCtx = {
  isLoaded: boolean;
  metaList: Meta[];
  runCommand: (command: string) => Promise<void>;
};

export const PictureMetadataContext = createContext<PictureMetadataCtx>(
  new DefaultContextError<PictureMetadataCtx>('PictureMetadataContext').proxy,
);

export const usePictureMetadata = (): PictureMetadataCtx => {
  return useContext(PictureMetadataContext);
};
