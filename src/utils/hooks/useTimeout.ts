import { useEffect } from 'react';

type UseTimeoutInput = {
  delayMs: number;
  onTimeout: () => void;
  isEnabled?: boolean;
};

export const useTimeout = ({
  delayMs,
  onTimeout,
  isEnabled = true,
}: UseTimeoutInput): void => {
  useEffect(() => {
    if (!isEnabled) {
      return undefined;
    }

    const timeoutId = setTimeout(onTimeout, delayMs);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [delayMs, onTimeout, isEnabled]);
};
