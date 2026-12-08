import { tag } from 'type-fest/source/opaque';
import { isEmptyton } from '../utils/lists/isEmptyton';
import { isSingleton } from '../utils/lists/isSingleton';
import { toOmniton } from '../utils/lists/toOmniton';
import { Meta, MetadataManager } from './metadataManager';
import c from 'chalk';

const DIVIDER = Array.from({ length: 40 }).fill('-').join('');

export const printDivider = () => {
  console.log(DIVIDER);
};

export const printMeta = (
  meta: Meta,
  includeDivider = false,
  longestTagNameLength = 0,
  indexSet = new Set<string>(),
  printsJson = false,
) => {
  if (printsJson) {
    console.log(JSON.stringify(meta.toJson()));
    return;
  }

  const tags = [...meta.tagMap.values()].sort((tagA, tagB) => {
    if (indexSet.has(tagA.name) && !indexSet.has(tagB.name)) {
      return -1;
    }

    if (!indexSet.has(tagA.name) && indexSet.has(tagB.name)) {
      return 1;
    }

    if (tagA.name < tagB.name) {
      return -1;
    }

    if (tagA.name === tagB.name) {
      return 0;
    }

    return 1;
  });

  console.log('Id   |', meta.id);
  console.log('File |', meta.filePath);
  console.log(
    'Tags |',
    tags
      .map((tag) => {
        const tagName = tag.name.padEnd(longestTagNameLength);
        const tagNameColor = indexSet.has(tag.name) ? c.cyanBright : c.cyan;
        const valueColor = indexSet.has(tag.name) ? c.italic.bold.gray : c.gray;

        const mutableValueList = tag.getValueList();
        const valueList = toOmniton(mutableValueList);

        let value: string;
        if (isEmptyton(valueList)) {
          value = '';
        } else if (isSingleton(valueList)) {
          value = `${valueColor(valueList[0])}`;
        } else {
          const joinedValues = valueList.toSorted().join(c.white(', '));
          value = `[${valueColor(joinedValues)}]`;
        }

        return `${tagNameColor(tagName)}: ${value}`;
      })
      .join('\n     | '),
  );
  if (meta.description !== undefined) {
    const formattedDescription = meta.description
      .split('\n')
      .map((line, index) => {
        const prefix = index === 0 ? 'Desc | ' : '     | ';
        return `${prefix}${line}`;
      })
      .join('\n');

    console.log(formattedDescription);
  }

  if (includeDivider) {
    printDivider();
  }
};

export const printNoData = () => {
  console.log('NO DATA');
};

export const printMetaList = (
  metaList: readonly Meta[],
  metadataManager: MetadataManager,
  printsJson = false,
) => {
  if (metaList.length === 0) {
    printNoData();
    return;
  }

  const sortedList = [...metaList].sort((metaA, metaB) => {
    if (metaA.filePath < metaB.filePath) {
      return 1;
    }

    if (metaA.filePath === metaB.filePath) {
      return 0;
    }

    return -1;
  });

  if (printsJson) {
    const metaJsonList = sortedList.map((meta) => meta.toJson());
    console.log(JSON.stringify(metaJsonList));
    return;
  }

  const longestTagNameLength = Math.max(
    ...metaList.flatMap((meta) => {
      return [...meta.tagMap.values()].map((tag) => tag.name.length);
    }),
  );

  const indexSet = metadataManager?.config.secondaryIndexes ?? new Set();

  sortedList.forEach((meta, index) => {
    printMeta(
      meta,
      index < metaList.length - 1,
      longestTagNameLength,
      indexSet,
    );
  });
};

export const printSearchResults = (
  metaList: readonly Meta[],
  resultCount: number,
  metadataManager: MetadataManager,
  printsJson = false,
) => {
  if (!printsJson) {
    console.log(`Found ${resultCount}; Showing ${metaList.length}`);
    printDivider();
  }

  printMetaList(metaList, metadataManager, printsJson);
};
