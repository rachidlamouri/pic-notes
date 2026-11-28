import { Timestamp } from './timestamp';
import { isOperable } from '../utils/operability/isOperable';
import { isSuboperable } from '../utils/operability/isSuboperable';
import { assertIsGuaranteed } from '../utils/undefined/assertIsGuaranteed';
import fs from 'fs';

export class Picture {
  fileName;
  filePath;
  timestamp;
  id;

  hadValidFileName: boolean;

  static getTimestampedFileName() {
    return `${Timestamp.fromNow().formatted}.png`;
  }

  static INPUT_FILE_NAME_REGEX =
    /^Screenshot (\d{4})-(\d{2})-(\d{2}) (\d{2})(\d{2})(\d{2})\.png$/;
  static TRANSFORMED_FILE_NAME_REGEX =
    /^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})\.png$/;

  constructor(fileName: string, filePath: string) {
    const fileNameTimestamp = Picture.parseFileName(fileName);
    const timestamp = fileNameTimestamp ?? Picture.parseLastModified(filePath);

    this.fileName = fileName;
    this.filePath = filePath;
    this.timestamp = timestamp;
    this.id = timestamp.hash;
    this.hadValidFileName = fileNameTimestamp !== null;
  }

  static parseFileName(fileName: string) {
    const match = [
      Picture.INPUT_FILE_NAME_REGEX,
      Picture.TRANSFORMED_FILE_NAME_REGEX,
    ]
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
  }

  static parseLastModified(filePath: string) {
    const stats = fs.statSync(filePath);
    const timestamp = Timestamp.fromDate(stats.mtime);
    return timestamp;
  }

  get transformedFileName() {
    const result = this.timestamp.formatted + '.png';
    return result;
  }

  get isTransformed() {
    return this.fileName === this.transformedFileName;
  }
}
