import { useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import type { MetaId } from '../../commands/metaSchema';
import {
  FocusedPictureContext,
  type FocusedPictureCtx,
} from './FocusedPictureContext';
import { usePictureMetadata } from './PictureMetadataContext';

export const FocusedPictureProvider = ({ children }: PropsWithChildren) => {
  const { metaList } = usePictureMetadata();
  const [selectedId, setSelectedId] = useState<MetaId | undefined>(undefined);
  const focusedId = selectedId ?? metaList[0]?.id;

  const context = useMemo(() => {
    const value: FocusedPictureCtx = { focusedId, focus: setSelectedId };
    return value;
  }, [focusedId]);

  return (
    <FocusedPictureContext.Provider value={context}>
      {children}
    </FocusedPictureContext.Provider>
  );
};
