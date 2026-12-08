export class DefaultObjectError<TCastType extends object> extends Error {
  constructor(messageSuffix: string) {
    super(`Attempted to access an uninitialized object: ${messageSuffix}`);
  }

  proxy: TCastType = (() => {
    const error = this;

    return new Proxy({} as TCastType, {
      get() {
        throw error;
      },
    });
  })();
}
