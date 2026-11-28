import { isDefined } from './isDefined';

export const withFallback = <TValue, TFallback>(
  value: TValue | undefined,
  fallback: TFallback,
): TValue | TFallback => {
  return isDefined(value) ? value : fallback;
};

export const withLazyFallback = <TValue, TFallback>(
  value: TValue | undefined,
  getFallback: () => TFallback,
): TValue | TFallback => {
  return isDefined(value) ? value : getFallback();
};
