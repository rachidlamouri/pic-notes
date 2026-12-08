import { ActionIcon, Tooltip } from '@mantine/core';
import { IconArrowsDiagonal } from '@tabler/icons-react';
import { useControls } from 'react-zoom-pan-pinch';

export const FitToViewButton = () => {
  const { fitToView } = useControls();

  return (
    <Tooltip label="Fit to view">
      <ActionIcon
        variant="default"
        size="sm"
        onClick={() => {
          fitToView();
        }}
      >
        <IconArrowsDiagonal size={14} />
      </ActionIcon>
    </Tooltip>
  );
};
