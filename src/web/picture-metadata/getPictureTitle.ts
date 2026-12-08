import type { Meta } from '../../commands/meta';
import { parseFileName } from '../../commands/parseFileName';
import { isSuboperable } from '../../utils/operability/isSuboperable';

export const getPictureTitle = (meta: Meta): string => {
  const fileName = meta.filePath.split('/').at(-1) ?? meta.filePath;
  const timestamp = parseFileName(fileName);

  if (isSuboperable(timestamp)) {
    return meta.filePath;
  }

  const { year, month, day, hour, minute, second } = timestamp;
  return `${year.slice(-2)}-${month}-${day} ${hour}-${minute}-${second}`;
};
