import { assertIsOperable } from '../../../operability/isOperable';
import type { ChaperoneRadio } from '../detail/DetailRadio';
import { Liaison } from './Liaison';

export type ChaperoneContext = {
  cohortId: string;
};

export abstract class Chaperone extends Liaison<
  ChaperoneRadio,
  ChaperoneContext
> {
  #cohortId: string | null = null;

  protected get cohortId(): string {
    assertIsOperable(
      this.#cohortId,
      'The cohortId cannot be accessed until onInitSubcontext is called',
    );

    return this.#cohortId;
  }

  protected onInitSubcontext({ cohortId }: ChaperoneContext): void {
    this.#cohortId = cohortId;
  }

  protected formatCohortLocator(venueId: string): string {
    return this.formatLocator([this.campusId, venueId, this.cohortId]);
  }
}
