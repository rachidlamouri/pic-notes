import { useState } from 'react';
import { Box, Image } from '@mantine/core';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import type { MetaId } from '../../commands/metaSchema';
import { isOperable } from '../../utils/operability/isOperable';
import { EdgeIndicatorFrame } from '../common/EdgeIndicatorFrame';
import { LoadingGate } from '../common/LoadingGate';
import { FitToViewButton } from './FitToViewButton';

type PictureViewerProps = {
  id: MetaId;
};

export const PictureViewer = ({ id }: PictureViewerProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCached, setIsCached] = useState(false);

  return (
    <Box w={640}>
      <LoadingGate isLoading={!isLoaded} skipMinimumDuration={isCached}>
        <TransformWrapper
          minScale={0.05}
          wheel={{ step: 0.002 }}
          limitToBounds={false}
          centerZoomedOut={false}
          panning={{ velocityDisabled: true }}
        >
          <Box pos="relative">
            <Box pos="absolute" top={12} right={12} style={{ zIndex: 1 }}>
              <FitToViewButton />
            </Box>
            <EdgeIndicatorFrame h="70dvh">
              <TransformComponent
                wrapperStyle={{ width: '100%', height: '100%' }}
                contentStyle={{ width: '100%', height: '100%' }}
              >
                <Image
                  ref={(imageElement) => {
                    const isImageCached =
                      isOperable(imageElement) &&
                      imageElement.complete &&
                      imageElement.naturalWidth > 0;

                    if (isImageCached) {
                      setIsCached(true);
                      setIsLoaded(true);
                    }
                  }}
                  src={`/api/pic/${id}`}
                  w="100%"
                  h="100%"
                  fit="contain"
                  onLoad={() => {
                    setIsLoaded(true);
                  }}
                  onError={() => {
                    setIsLoaded(true);
                  }}
                />
              </TransformComponent>
            </EdgeIndicatorFrame>
          </Box>
        </TransformWrapper>
      </LoadingGate>
    </Box>
  );
};
