import { Stack } from '@mantine/core';
import { LoadingGate } from '../common/LoadingGate';
import { useFocusedPicture } from './FocusedPictureContext';
import { usePictureMetadata } from './PictureMetadataContext';
import { PictureListItem } from './PictureListItem';

export const PictureNav = () => {
  const { isLoaded, metaList } = usePictureMetadata();
  const { focusedId, focus } = useFocusedPicture();

  return (
    <LoadingGate isLoading={!isLoaded}>
      <Stack gap={0} pr={6}>
        {metaList.map((meta) => {
          return (
            <PictureListItem
              key={meta.id}
              meta={meta}
              isFocused={meta.id === focusedId}
              onFocus={() => {
                focus(meta.id);
              }}
            />
          );
        })}
      </Stack>
    </LoadingGate>
  );
};
