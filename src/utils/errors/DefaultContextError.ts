import { DefaultObjectError } from './DefaultObjectError';

export class DefaultContextError<
  TCastType extends object,
> extends DefaultObjectError<TCastType> {
  constructor(contextName: string) {
    super(
      `React context "${contextName}". You're probably missing a provider.`,
    );
  }
}
