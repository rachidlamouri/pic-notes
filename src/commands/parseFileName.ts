import { isOperable } from '../utils/operability/isOperable';
import { isSuboperable } from '../utils/operability/isSuboperable';
import { assertIsGuaranteed } from '../utils/undefined/assertIsGuaranteed';
import { Timestamp } from './timestamp';

const INPUT_FILE_NAME_REGEX =
  /^Screenshot (\d{4})-(\d{2})-(\d{2}) (\d{2})(\d{2})(\d{2})\.png$/;
const TRANSFORMED_FILE_NAME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})\.png$/;

export const parseFileName = (fileName: string): Timestamp | null => {
  const match = [INPUT_FILE_NAME_REGEX, TRANSFORMED_FILE_NAME_REGEX]
    .map((regex) => fileName.match(regex))
    .find(isOperable);

  if (isSuboperable(match)) {
    return null;
  }

  const [_, year, month, day, hour, minute, second] = match;
  const guarantee = 'all filename regexes capture a full datetime';
  assertIsGuaranteed(year, guarantee);
  assertIsGuaranteed(month, guarantee);
  assertIsGuaranteed(day, guarantee);
  assertIsGuaranteed(hour, guarantee);
  assertIsGuaranteed(minute, guarantee);
  assertIsGuaranteed(second, guarantee);
  const timestamp = new Timestamp(year, month, day, hour, minute, second);
  return timestamp;
};
