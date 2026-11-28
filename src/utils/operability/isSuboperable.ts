export type Suboperable = undefined | null;

export const isSuboperable = (value: unknown): value is Suboperable => {
  return value === undefined || value === null;
};
