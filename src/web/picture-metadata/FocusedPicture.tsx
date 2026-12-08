import { useFocusedPicture } from './FocusedPictureContext';
import { PictureViewer } from './PictureViewer';

export const FocusedPicture = () => {
  const { focusedId } = useFocusedPicture();

  if (focusedId === undefined) {
    return null;
  }

  return <PictureViewer key={focusedId} id={focusedId} />;
};
