import { createContext, useContext } from 'react';
import type { MetaId } from '../../commands/metaSchema';
import { DefaultContextError } from '../../utils/errors/DefaultContextError';

export type FocusedPictureCtx = {
  focusedId: MetaId | undefined;
  focus: (id: MetaId) => void;
};

export const FocusedPictureContext = createContext<FocusedPictureCtx>(
  new DefaultContextError<FocusedPictureCtx>('FocusedPictureContext').proxy,
);

export const useFocusedPicture = (): FocusedPictureCtx => {
  const result = useContext(FocusedPictureContext);
  return result;
};
