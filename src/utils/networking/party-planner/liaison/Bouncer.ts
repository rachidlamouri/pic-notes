import type { StandardEmptyObject } from '../../../objects/StandardEmptyObject';
import type { BouncerRadio } from '../detail/DetailRadio';
import { Liaison } from './Liaison';

export abstract class Bouncer extends Liaison<
  BouncerRadio,
  StandardEmptyObject
> {
  protected onInitSubcontext(): void {
    // no op
  }
}
