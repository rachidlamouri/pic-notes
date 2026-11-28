/**
 * The error that should be thrown by custom assertion predicates so that
 * various levels of code can forward any relevant context
 */
export class AssertionError extends Error {
  constructor(errorReason: string, contextualReason: string) {
    const message = `${errorReason}: ${contextualReason}`;

    super(message);
  }
}
