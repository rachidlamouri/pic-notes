import { assertIsOperable } from '../../../operability/isOperable';
import { AssertionError } from '../../../errors/AssertionError';
import type { Inhabiton } from '../../../lists/ListCardinality';
import { partyScanner } from '../shared/PartyScanner';
import type { AnyRadio } from '../shared/Radio';

export type LiaisonContext<TRadio extends AnyRadio, TSubcontext> = {
  radio: TRadio;
  campusId: string;
  subcontext: TSubcontext;
};

export type AssertIsDelimiterFreeInput = {
  textName: string;
  text: string;
  contextualReason: string;
};

export abstract class Liaison<TRadio extends AnyRadio, TSubcontext> {
  static readonly #LOCATOR_DELIMITER = '_';

  protected static assertIsDelimiterFree({
    textName,
    text,
    contextualReason,
  }: AssertIsDelimiterFreeInput): void {
    const isDelimiterFree = !text.includes(Liaison.#LOCATOR_DELIMITER);

    if (isDelimiterFree) {
      return;
    }

    throw new AssertionError(
      `Expected ${textName} to not contain the delimiter "${Liaison.#LOCATOR_DELIMITER}"`,
      contextualReason,
    );
  }

  #radio: TRadio | null = null;
  #campusId: string | null = null;

  protected get radio(): TRadio {
    assertIsOperable(
      this.#radio,
      'The radio cannot be accessed until init is called with a radio',
    );

    return this.#radio;
  }

  protected get campusId(): string {
    assertIsOperable(
      this.#campusId,
      'The campusId cannot be accessed until init is called with a campusId',
    );

    return this.#campusId;
  }

  protected get detailChannelId(): string {
    return partyScanner.formatDetailChannelId();
  }

  init({
    radio,
    campusId,
    subcontext,
  }: LiaisonContext<TRadio, TSubcontext>): void {
    this.#radio = radio;
    this.#campusId = campusId;

    this.onInitSubcontext(subcontext);
    this.onInitLiaison();
    this.onInit();
  }

  /** Implemented by direct Liaison subclasses */
  protected abstract onInitSubcontext(subcontext: TSubcontext): void;

  /** Implemented by the soiree adapters */
  protected abstract onInitLiaison(): void;

  /** Implemented by the concrete star network adapters */
  protected abstract onInit(): void;

  protected formatLocator(parts: Inhabiton<string>): string {
    parts.forEach((part) => {
      Liaison.assertIsDelimiterFree({
        textName: 'locator part',
        text: part,
        contextualReason: 'Locators must be unambiguous',
      });
    });

    return parts.join(Liaison.#LOCATOR_DELIMITER);
  }

  protected formatCampusLocator(): string {
    return this.formatLocator([this.campusId]);
  }

  protected formatVenueLocator(venueId: string): string {
    return this.formatLocator([this.campusId, venueId]);
  }
}
