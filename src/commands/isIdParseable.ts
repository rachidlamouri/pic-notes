export const ID_REGEX =
  /^((((?<year>\d{4}|\d{2})-?)?((?<month>\d{2})-?))?(?<day>\d{2}):?)?(?<hour>\d{2})-?(?<minuteTens>\d)-?(?<minuteOnes>\d)-?(?<second>\d{2})$/;

export const isIdParseable = (inputId: string): boolean => {
  return ID_REGEX.test(inputId);
};
