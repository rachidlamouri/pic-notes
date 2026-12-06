/**
 * Copied from type-fest 6.0.3 which requires ESM
 */
export type KeyAsString<TObject> = `${Extract<keyof TObject, string | number>}`;
