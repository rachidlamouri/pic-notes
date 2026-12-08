import { Badge, Group, Pill, Stack } from '@mantine/core';
import type { Meta } from '../../commands/meta';

type PictureTagsProps = {
  meta: Meta;
};

export const PictureTags = ({ meta }: PictureTagsProps) => {
  return (
    <Stack gap="xs">
      {meta.getAllTags().map((tag) => {
        return (
          <Group key={tag.name} gap="xs">
            <Badge size="sm">{tag.name}</Badge>
            <Pill.Group>
              {tag.getValueList().map((value) => {
                return <Pill key={value}>{value}</Pill>;
              })}
            </Pill.Group>
          </Group>
        );
      })}
    </Stack>
  );
};
