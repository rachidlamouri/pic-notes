import { assertIsDefined } from './isDefined';

/**
 * Variation of "assertIsDefined" for when the developer knows the value is defined but TypeScript cannot infer it
 *
 * @note the omission of "null" is intentional as this is meant for map, object, and array lookups
 */
export function assertIsGuaranteed<TValue>(
  value: TValue | undefined,
  /** State why the value is guaranteed to be defined */
  guarantee: string,
): asserts value is TValue {
  assertIsDefined(value, `Check ${guarantee}`);
}
