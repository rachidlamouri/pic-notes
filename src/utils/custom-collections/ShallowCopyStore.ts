import type { Unsubscriber } from '../functions/Unsubscriber';
import { StandardObject } from '../objects/StandardObject';

type Registrar = (onStoreChange: () => void) => Unsubscriber;

type ShallowCopyStoreInput<TValue extends StandardObject> = {
  initialValue: TValue;
  registrar: Registrar;
};

export class ShallowCopyStore<TValue extends StandardObject> {
  value: TValue;
  readonly register: Registrar;

  constructor({ initialValue, registrar }: ShallowCopyStoreInput<TValue>) {
    this.value = initialValue;
    this.register = registrar;
  }

  readonly subscribe = (onStoreChange: () => void): Unsubscriber => {
    const cleanup = this.register(() => {
      this.updateValue();
      onStoreChange();
    });

    return cleanup;
  };

  private updateValue() {
    this.value = {
      ...this.value,
    };
  }

  readonly getSnapshot = (): TValue => {
    return this.value;
  };
}
