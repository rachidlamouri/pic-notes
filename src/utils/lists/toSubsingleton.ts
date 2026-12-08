export const toSubsingleton = <TValue>(value: TValue | undefined) => {
  return value === undefined ? [] : [value];
};
