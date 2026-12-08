import { parseFileName } from './parseFileName';
import { Timestamp } from './timestamp';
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

  constructor(fileName: string, filePath: string) {
    const fileNameTimestamp = parseFileName(fileName);
    const timestamp = fileNameTimestamp ?? Picture.parseLastModified(filePath);

    this.fileName = fileName;
    this.filePath = filePath;
    this.timestamp = timestamp;
    this.id = timestamp.hash;
    this.hadValidFileName = fileNameTimestamp !== null;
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
