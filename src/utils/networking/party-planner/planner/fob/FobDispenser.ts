import { CustomMap } from '../../../../custom-collections/CustomMap';
import { CustomSet } from '../../../../custom-collections/CustomSet';
import type { Unsubscriber } from '../../../../functions/Unsubscriber';
import { isDefined } from '../../../../undefined/isDefined';
import type { Listener } from '../../shared/Listener';
import { GenericFob } from './Fob';
import { GenericFobRole } from './FobRole';

export type Dispensable = {
  dispense(otherSideSoireeLocator: string): void;
  dispose(otherSideSoireeLocator: string): void;
};

type FobDispenserInput = {
  roles: GenericFobRole[];
  buildFob: (
    role: GenericFobRole,
    otherSideSoireeLocator: string,
  ) => GenericFob;
};

export class FobDispenser implements Dispensable {
  readonly #buildFob: (
    role: GenericFobRole,
    otherSideSoireeLocator: string,
  ) => GenericFob;
  readonly #fobsByLocator = new CustomMap<string, GenericFob[]>({
    createValue: () => [],
  });
  readonly #listenersByRole: CustomMap<
    GenericFobRole,
    CustomSet<Listener<GenericFob>>,
    Listener<GenericFob>
  >;

  constructor({ roles, buildFob }: FobDispenserInput) {
    this.#buildFob = buildFob;
    this.#listenersByRole = new CustomMap({
      initialKeys: roles,
      createValue: CustomSet.createSet,
      updateValue: CustomSet.updateSet,
      removeSubvalue: CustomSet.deleteValue,
    });
  }

  register(role: GenericFobRole, listener: Listener<GenericFob>): Unsubscriber {
    const listenersByRole = this.#listenersByRole;
    listenersByRole.setSubvalue(role, listener);

    return function cleanup(): void {
      listenersByRole.deleteSubvalue(role, listener);
    };
  }

  dispense(otherSideSoireeLocator: string): void {
    const fobWithListenersList = this.#listenersByRole
      .listEntries()
      .map(([role, listeners]) => {
        const fob = this.#buildFob(role, otherSideSoireeLocator);

        return {
          fob,
          listeners,
        };
      });

    fobWithListenersList.forEach(({ fob, listeners }) => {
      listeners.forEach((listen) => {
        listen(fob);
      });
    });

    const fobs = fobWithListenersList.map(({ fob }) => fob);
    this.#fobsByLocator.set(otherSideSoireeLocator, fobs);
  }

  dispose(otherSideSoireeLocator: string): void {
    this.#fobsByLocator.ephemeralGet(otherSideSoireeLocator).forEach((fob) => {
      if (isDefined(fob.dispose)) {
        fob.dispose();
      }
    });

    this.#fobsByLocator.delete(otherSideSoireeLocator);
  }
}
