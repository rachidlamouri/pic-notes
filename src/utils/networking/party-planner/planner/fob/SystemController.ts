import { CustomSet } from '../../../../custom-collections/CustomSet';
import type { Unsubscriber } from '../../../../functions/Unsubscriber';
import type { Listener } from '../../shared/Listener';

export abstract class SystemController {
  readonly #statusChangedListeners = new CustomSet<Listener<void>>();

  onStatusChanged = (listener: Listener<void>): Unsubscriber => {
    this.#statusChangedListeners.add(listener);

    const cleanup = (): void => {
      this.#statusChangedListeners.delete(listener);
    };

    return cleanup;
  };

  protected notifyStatusChanged(): void {
    this.#statusChangedListeners.forEach((listen) => {
      listen();
    });
  }
}
