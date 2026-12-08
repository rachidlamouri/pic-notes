import { useState } from 'react';
import type { ReactNode } from 'react';
import { Box, useMantineTheme } from '@mantine/core';
import type { BoxProps } from '@mantine/core';
import { useTransformEffect } from 'react-zoom-pan-pinch';
import { isSuboperable } from '../../utils/operability/isSuboperable';

const BORDER_WIDTH = 4;

type ContentEdges = {
  hasContentOutsideLeftEdge: boolean;
  hasContentOutsideRightEdge: boolean;
  hasContentOutsideTopEdge: boolean;
  hasContentOutsideBottomEdge: boolean;
};

const areEdgesEqual = (edgesA: ContentEdges, edgesB: ContentEdges): boolean => {
  return (
    edgesA.hasContentOutsideLeftEdge === edgesB.hasContentOutsideLeftEdge &&
    edgesA.hasContentOutsideRightEdge === edgesB.hasContentOutsideRightEdge &&
    edgesA.hasContentOutsideTopEdge === edgesB.hasContentOutsideTopEdge &&
    edgesA.hasContentOutsideBottomEdge === edgesB.hasContentOutsideBottomEdge
  );
};

type EdgeIndicatorFrameProps = BoxProps & {
  children: ReactNode;
};

export const EdgeIndicatorFrame = ({
  children,
  ...boxProps
}: EdgeIndicatorFrameProps) => {
  const theme = useMantineTheme();
  const borderColor = theme.colors.dark[4];
  const highlightColor = theme.colors.gray[5];

  const [edges, setEdges] = useState<ContentEdges>({
    hasContentOutsideLeftEdge: false,
    hasContentOutsideRightEdge: false,
    hasContentOutsideTopEdge: false,
    hasContentOutsideBottomEdge: false,
  });

  useTransformEffect(({ state, instance }) => {
    const { wrapperComponent, contentComponent } = instance;
    if (isSuboperable(wrapperComponent) || isSuboperable(contentComponent)) {
      return;
    }

    const { positionX, positionY, scale } = state;
    const contentRight = positionX + contentComponent.offsetWidth * scale;
    const contentBottom = positionY + contentComponent.offsetHeight * scale;

    const nextEdges: ContentEdges = {
      hasContentOutsideLeftEdge: positionX < 0,
      hasContentOutsideRightEdge: contentRight > wrapperComponent.offsetWidth,
      hasContentOutsideTopEdge: positionY < 0,
      hasContentOutsideBottomEdge:
        contentBottom > wrapperComponent.offsetHeight,
    };

    setEdges((previousEdges) => {
      return areEdgesEqual(previousEdges, nextEdges)
        ? previousEdges
        : nextEdges;
    });
  });

  return (
    <Box
      {...boxProps}
      style={{
        overflow: 'hidden',
        borderStyle: 'solid',
        borderWidth: BORDER_WIDTH,
        borderRadius: 8,
        borderColor,
        borderLeftColor: edges.hasContentOutsideLeftEdge
          ? highlightColor
          : borderColor,
        borderRightColor: edges.hasContentOutsideRightEdge
          ? highlightColor
          : borderColor,
        borderTopColor: edges.hasContentOutsideTopEdge
          ? highlightColor
          : borderColor,
        borderBottomColor: edges.hasContentOutsideBottomEdge
          ? highlightColor
          : borderColor,
      }}
    >
      {children}
    </Box>
  );
};
