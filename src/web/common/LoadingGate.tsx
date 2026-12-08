import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { Box, Center, Loader } from '@mantine/core';
import { useTimeout } from '../../utils/hooks/useTimeout';

type LoadingGateProps = {
  isLoading: boolean;
  minimumDurationMs?: number;
  skipMinimumDuration?: boolean;
  children: ReactNode;
};

export const LoadingGate = ({
  isLoading,
  minimumDurationMs = 600,
  skipMinimumDuration: isMinimumDurationSkipped = false,
  children,
}: LoadingGateProps) => {
  const [hasMinimumDurationElapsed, setHasMinimumDurationElapsed] =
    useState(false);

  useTimeout({
    delayMs: minimumDurationMs,
    onTimeout: useCallback(() => {
      setHasMinimumDurationElapsed(true);
    }, []),
    isEnabled: !hasMinimumDurationElapsed,
  });

  const isWaitingOnMinimumDuration =
    !hasMinimumDurationElapsed && !isMinimumDurationSkipped;
  const isGateClosed = isLoading || isWaitingOnMinimumDuration;

  return (
    <>
      {isGateClosed && (
        <Center h="60vh">
          <Loader type="bars" />
        </Center>
      )}
      <Box display={isGateClosed ? 'none' : 'block'}>{children}</Box>
    </>
  );
};
