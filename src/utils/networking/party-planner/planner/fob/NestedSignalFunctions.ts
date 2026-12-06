import { CustomMap } from '../../../../custom-collections/CustomMap';
import type { AnyUnaryFunction } from '../../../../functions/AnyUnaryFunction';
import { passthrough } from '../../../../functions/passthrough';

export type RoleSignalFunction<TSignalFunction extends AnyUnaryFunction> = {
  role: string;
  signalName: string;
  signalFunction: TSignalFunction;
};

class SignalFunctionBySignalName<
  TSignalFunction extends AnyUnaryFunction,
> extends CustomMap<string, TSignalFunction> {}

export class NestedSignalFunctions<
  TSignalFunction extends AnyUnaryFunction,
> extends CustomMap<
  string,
  SignalFunctionBySignalName<TSignalFunction>,
  RoleSignalFunction<TSignalFunction>
> {
  constructor(roleSignalFunctions: RoleSignalFunction<TSignalFunction>[]) {
    super({
      initialSubentries: roleSignalFunctions.map((roleSignalFunction) => {
        return [roleSignalFunction.role, roleSignalFunction] as const;
      }),
      createValue: () => {
        return new SignalFunctionBySignalName<TSignalFunction>();
      },
      updateValue: (
        functionBySignalName,
        { signalName, signalFunction },
      ): undefined => {
        functionBySignalName.set(signalName, signalFunction);
      },
    });
  }

  toNestedObject(): Record<string, Record<string, TSignalFunction>> {
    return this.toObject((functionBySignalName) => {
      return functionBySignalName.toObject(passthrough);
    });
  }
}
