import type { Radio } from '../shared/Radio';
import type { ButlerToFobCarrier } from './ButlerToFobCarrier';
import type { ConciergeToFobCarrier } from './ConciergeToFobCarrier';
import type { FobToButlerCarrier } from './FobToButlerCarrier';
import type { FobToConciergeCarrier } from './FobToConciergeCarrier';

export type ButlerSignalingRadio = Radio<
  ButlerToFobCarrier,
  FobToButlerCarrier
>;

export type ConciergeSignalingRadio = Radio<
  ConciergeToFobCarrier,
  FobToConciergeCarrier
>;

export type VenueFobSignalingRadio = Radio<
  FobToConciergeCarrier,
  ConciergeToFobCarrier
>;

export type CohortFobSignalingRadio = Radio<
  FobToButlerCarrier,
  ButlerToFobCarrier
>;
