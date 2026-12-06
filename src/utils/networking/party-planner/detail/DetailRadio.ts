import type { SingleChannelRadio } from '../shared/SingleChannelRadio';
import type { BouncerToConciergeCarrier } from './BouncerToConciergeCarrier';
import type { ButlerToChaperoneCarrier } from './ButlerToChaperoneCarrier';
import type { ChaperoneToButlerCarrier } from './ChaperoneToButlerCarrier';
import type { ConciergeToBouncerCarrier } from './ConciergeToBouncerCarrier';

export type ConciergeDetailRadio = SingleChannelRadio<
  ConciergeToBouncerCarrier,
  BouncerToConciergeCarrier
>;

export type BouncerRadio = SingleChannelRadio<
  BouncerToConciergeCarrier,
  ConciergeToBouncerCarrier
>;

export type ButlerDetailRadio = SingleChannelRadio<
  ButlerToChaperoneCarrier,
  ChaperoneToButlerCarrier
>;

export type ChaperoneRadio = SingleChannelRadio<
  ChaperoneToButlerCarrier,
  ButlerToChaperoneCarrier
>;
