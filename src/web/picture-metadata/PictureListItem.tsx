import { Group, NavLink, Stack, Text } from '@mantine/core';
import type { Meta } from '../../commands/meta';
import { getPictureTitle } from './getPictureTitle';
import { PictureTags } from './PictureTags';

type PictureListItemProps = {
  meta: Meta;
  isFocused: boolean;
  onFocus: () => void;
};

export const PictureListItem = ({
  meta,
  isFocused,
  onFocus,
}: PictureListItemProps) => {
  return (
    <NavLink
      label={
        <Group justify="space-between" wrap="nowrap">
          <Text>{getPictureTitle(meta)}</Text>
          <Text c="dimmed">{meta.id}</Text>
        </Group>
      }
      description={
        <Stack gap="xs">
          <PictureTags meta={meta} />
          {meta.hasDescription && (
            <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
              {meta.description}
            </Text>
          )}
        </Stack>
      }
      active={isFocused}
      onClick={onFocus}
    />
  );
};
