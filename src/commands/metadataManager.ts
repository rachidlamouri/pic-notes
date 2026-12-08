import { assertIsGuaranteed } from '../utils/undefined/assertIsGuaranteed';
import { assertIsDefined } from '../utils/undefined/isDefined';
import { Multiton } from '../utils/lists/ListCardinality';
import { PicturesManager } from './picturesManager';
import fs from 'fs';
import { withExit } from './withExit';
import { unknown, z } from 'zod';
import { HighlightSpanKind } from 'typescript';
import { tl } from '../tag-language/tagParser';
import { SetFieldType, SetOptional } from 'type-fest';
import {
  GenericModificationOperationNode,
  ModificationOperationNode,
} from '../tag-language/nodes/modification-nodes/modificationOperationNode';
import { LookupOperationNode } from '../tag-language/nodes/search-nodes/lookup-operations/lookupOperationNode';
import { Meta, Tag, TagMap } from './meta';
import { MetaIdSchema, MetaSchema, TagNameSchema } from './metaSchema';
import type {
  MetaId,
  MetaJson,
  SecondaryIndexKey,
  TagName,
  TagValue,
  TagValueList,
} from './metaSchema';

export { Meta, Tag } from './meta';

export type {
  MetaId,
  MetaJson,
  TagName,
  TagValue,
  TagValueList,
} from './metaSchema';

const IdSetSchema = z.array(MetaIdSchema);
type IdSetJson = z.infer<typeof IdSetSchema>;

export class IdSet extends Set<string> {}

const MetaByIdSchema = z.record(MetaIdSchema, MetaSchema);
type MetaByJsonId = z.infer<typeof MetaByIdSchema>;

type MetaById = Record<Meta['id'], Meta>;

const IndexValueV1Schema = IdSetSchema;
const IndexValueV2Schema = z.object({
  description: z.string(),
  ids: IdSetSchema,
});
const IndexValueSchema = z.union([IndexValueV1Schema, IndexValueV2Schema]);
type IndexValueJson = z.infer<typeof IndexValueSchema>;

class IndexValue {
  description: string;
  ids: IdSet;

  constructor(description: string, ids: IdSet) {
    this.description = description;
    this.ids = ids;
  }

  static fromJson(json: IndexValueJson): IndexValue {
    const description = Array.isArray(json) ? '' : json.description;
    const ids = new IdSet(Array.isArray(json) ? json : json.ids);

    const value = new IndexValue(description, ids);
    return value;
  }

  toJson(): IndexValueJson {
    const serializedIds = [...this.ids];

    if (this.description === '') {
      return serializedIds;
    }

    return {
      description: this.description,
      ids: serializedIds,
    };
  }
}

const PrimaryIndexSchema = z.record(TagNameSchema, IndexValueSchema);
type PrimaryIndexJson = z.infer<typeof PrimaryIndexSchema>;

type PrimaryIndex = Record<TagName, IndexValue>;

const SecondaryIndexKeySchema = z.custom<SecondaryIndexKey>(
  (value: unknown) => {
    return (
      typeof value === 'string' && tl.secondaryIndexKey.parse(value).status
    );
  },
);

type SecondaryIndexJson = Record<SecondaryIndexKey, IndexValueJson>;
const SecondaryIndexSchema = z.custom<SecondaryIndexJson>((value: unknown) => {
  return z.record(SecondaryIndexKeySchema, IndexValueSchema).safeParse(value)
    .success;
});

type SecondaryIndex = Record<SecondaryIndexKey, IndexValue>;
const getEntriesForRecordKeyedBySecondaryIndexKey = <T>(
  record: Record<SecondaryIndexKey, T>,
): [SecondaryIndexKey, T][] => {
  return Object.entries(record) as [SecondaryIndexKey, T][];
};
const getRecordForEntriesWithSecondaryIndexKey = <T>(
  entries: [SecondaryIndexKey, T][],
): Record<SecondaryIndexKey, T> => {
  return Object.fromEntries(entries);
};

const MetadataSchema = z.object({
  metaById: MetaByIdSchema,
  /** @deprecated */
  idSetByTag: PrimaryIndexSchema.optional(),
  /** @deprecated */
  idSetByTagName: PrimaryIndexSchema.optional(),
  primaryIndex: PrimaryIndexSchema.optional(),
  secondaryIndex: SecondaryIndexSchema.optional(),
});
type MetadataJson = SetOptional<
  SetFieldType<
    z.infer<typeof MetadataSchema>,
    'secondaryIndex',
    SecondaryIndexJson
  >,
  'secondaryIndex'
>;

type MetadataInput = {
  metaById: MetaById;
  primaryIndex: PrimaryIndex;
  secondaryIndex: SecondaryIndex;
};
class Metadata implements MetadataInput {
  metaById: MetaById;
  primaryIndex: PrimaryIndex;
  secondaryIndex: SecondaryIndex;

  constructor({ metaById, primaryIndex, secondaryIndex }: MetadataInput) {
    this.metaById = metaById;
    this.primaryIndex = primaryIndex;
    this.secondaryIndex = secondaryIndex;
  }

  toJson(): MetadataJson {
    const metaByIdJson: MetadataJson['metaById'] = Object.fromEntries(
      Object.entries(this.metaById).map(([id, meta]) => {
        const metaJson = meta.toJson();
        return [id, metaJson];
      }),
    );

    const primaryIndexJson: PrimaryIndexJson = Object.fromEntries(
      Object.entries(this.primaryIndex)
        .toSorted(([tagNameA], [tagNameB]) => {
          return tagNameA.localeCompare(tagNameB);
        })
        .map(([tagName, indexValue]) => {
          return [tagName, indexValue.toJson()];
        }),
    );

    const secondaryIndexEntries = getEntriesForRecordKeyedBySecondaryIndexKey(
      this.secondaryIndex,
    );
    const secondaryIndexJson: SecondaryIndexJson =
      getRecordForEntriesWithSecondaryIndexKey(
        secondaryIndexEntries
          .toSorted(([secondaryIndexKeyA], [secondaryIndexKeyB]) => {
            return secondaryIndexKeyA.localeCompare(secondaryIndexKeyB);
          })
          .map(([secondaryIndexKey, indexValue]) => {
            return [secondaryIndexKey, indexValue.toJson()];
          }),
      );

    const metadataJson: MetadataJson = {
      metaById: metaByIdJson,
      primaryIndex: primaryIndexJson,
      secondaryIndex: secondaryIndexJson,
    };

    return metadataJson;
  }

  static fromJson(metadataJson: MetadataJson): Metadata {
    const metaById: Metadata['metaById'] = Object.fromEntries(
      Object.entries(metadataJson.metaById).map(([id, metaJson]) => {
        const meta = Meta.fromJson(metaJson);
        return [id, meta];
      }),
    );

    const primaryIndexJson: PrimaryIndexJson =
      metadataJson.idSetByTag ??
      metadataJson.idSetByTagName ??
      metadataJson.primaryIndex ??
      {};
    const primaryIndex: Metadata['primaryIndex'] = Object.fromEntries(
      Object.entries(primaryIndexJson).map(([tagName, indexValueJson]) => {
        return [tagName, IndexValue.fromJson(indexValueJson)];
      }),
    );

    const secondaryIndexJson: SecondaryIndexJson =
      metadataJson.secondaryIndex ?? {};
    const secondaryIndexJsonEntries =
      getEntriesForRecordKeyedBySecondaryIndexKey(secondaryIndexJson);
    const secondaryIndex: SecondaryIndex =
      getRecordForEntriesWithSecondaryIndexKey(
        secondaryIndexJsonEntries.map(
          ([serializedIndexKey, indexValueJson]: [
            SecondaryIndexKey,
            IndexValueJson,
          ]) => {
            return [serializedIndexKey, IndexValue.fromJson(indexValueJson)];
          },
        ),
      );

    return new Metadata({
      metaById,
      primaryIndex,
      secondaryIndex,
    });
  }
}

const ConfigSchema = z.object({
  secondaryIndexes: IdSetSchema,
});
type ConfigJson = z.infer<typeof ConfigSchema>;

type ConfigInput = {
  secondaryIndexes: Set<TagName>;
};
class Config {
  secondaryIndexes: Set<TagName>;

  constructor({ secondaryIndexes }: ConfigInput) {
    this.secondaryIndexes = secondaryIndexes;
  }

  static fromJson(configJson: ConfigJson) {
    return new Config({
      secondaryIndexes: new Set(configJson.secondaryIndexes),
    });
  }
}

export function assertTagMapHasTag(tag: Tag | undefined): asserts tag is Tag {
  assertIsGuaranteed(tag, 'the tag index only lists meta that have the tag');
}

export class MetadataManager {
  metadata: Metadata = new Metadata({
    metaById: {},
    primaryIndex: {},
    secondaryIndex: {},
  });

  config = new Config({
    secondaryIndexes: new Set(),
  });

  static FREEFORM_FILE_PATH = 'freeform';
  static METADATA_FILE_PATH = '.metadata';
  static CONFIG_FILE_PATH = '.notes-config';

  init(picsManager: PicturesManager) {
    const pictureList = picsManager.pictureList;
    const { metadata, config } = this.read();

    const picAndGuaranteedMetaList = pictureList.map((pic) => {
      const guaranteedMeta = new Meta({
        id: pic.id,
        filePath: pic.filePath,
        tagMap: metadata.metaById[pic.id]?.tagMap ?? new TagMap(),
        description: metadata.metaById[pic.id]?.description,
      });

      return {
        pic,
        guaranteedMeta,
      };
    });

    const guaranteedMetaById: MetaById = Object.fromEntries(
      picAndGuaranteedMetaList.map(({ pic, guaranteedMeta }) => {
        return [pic.id, guaranteedMeta] as const;
      }),
    );

    const pictureTagList = picAndGuaranteedMetaList.flatMap(
      ({ pic, guaranteedMeta }) => {
        return guaranteedMeta.getAllTags().map((tag) => {
          return {
            pic,
            tag,
          };
        });
      },
    );

    const guaranteedPrimaryIndex: PrimaryIndex = {};
    pictureTagList.forEach(({ pic, tag }) => {
      const guaranteedIndexValue: IndexValue =
        guaranteedPrimaryIndex[tag.name] ??
        new IndexValue(
          metadata.primaryIndex[tag.name]?.description ?? '',
          new IdSet(),
        );

      guaranteedIndexValue.ids.add(pic.id);
      guaranteedPrimaryIndex[tag.name] = guaranteedIndexValue;
    });

    const guaranteedSecondaryIndex: SecondaryIndex = {};
    pictureTagList
      .filter(({ tag }) => config.secondaryIndexes.has(tag.name))
      .flatMap(({ pic, tag }) => {
        return tag.getValueList().flatMap((value) => {
          return {
            pic,
            tag,
            value,
          };
        });
      })
      .forEach(({ pic, tag, value }) => {
        const key: SecondaryIndexKey = `${tag.name}:${value}`;

        const guaranteedIndexValue =
          guaranteedSecondaryIndex[key] ??
          new IndexValue(
            metadata.secondaryIndex[key]?.description ?? '',
            new IdSet(),
          );
        guaranteedIndexValue.ids.add(pic.id);
        guaranteedSecondaryIndex[key] = guaranteedIndexValue;
      });

    const guaranteedMetadata = new Metadata({
      metaById: guaranteedMetaById,
      primaryIndex: guaranteedPrimaryIndex,
      secondaryIndex: guaranteedSecondaryIndex,
    });

    this.write(guaranteedMetadata);
    this.metadata = guaranteedMetadata;
    this.config = config;
  }

  private readMetadata(): Metadata {
    const defaultData: MetadataJson = {
      metaById: {},
    };

    const text = fs.readFileSync(MetadataManager.METADATA_FILE_PATH, 'utf8');
    const unknownData: unknown = text === '' ? defaultData : JSON.parse(text);

    const metadataJson: MetadataJson = MetadataSchema.parse(unknownData);
    const metadata = Metadata.fromJson(metadataJson);

    return metadata;
  }

  private readConfig(): Config {
    const defaultData: ConfigJson = {
      secondaryIndexes: [],
    };

    const text = fs.readFileSync(MetadataManager.CONFIG_FILE_PATH, 'utf8');
    const unknownData: unknown = text === '' ? defaultData : JSON.parse(text);

    const configJson: ConfigJson = ConfigSchema.parse(unknownData);
    const config = Config.fromJson(configJson);

    return config;
  }

  private read(): { metadata: Metadata; config: Config } {
    return {
      metadata: this.readMetadata(),
      config: this.readConfig(),
    };
  }

  private write(metadata: Metadata): void {
    const metadataJson = metadata.toJson();
    const text = JSON.stringify(metadataJson, null, 2);

    fs.writeFileSync(MetadataManager.METADATA_FILE_PATH, text);
  }

  updatePrimaryIndexDescriptions(descriptionByKey: Record<string, string>) {
    Object.entries(this.metadata.primaryIndex).forEach(([key, indexValue]) => {
      indexValue.description = descriptionByKey[key] ?? indexValue.description;
    });

    this.write(this.metadata);
  }

  updateSecondaryIndexDescriptions(
    descriptionByKey: Record<SecondaryIndexKey, string>,
  ) {
    getEntriesForRecordKeyedBySecondaryIndexKey(
      this.metadata.secondaryIndex,
    ).forEach(([key, indexValue]) => {
      indexValue.description = descriptionByKey[key] ?? indexValue.description;
    });

    this.write(this.metadata);
  }

  modify(
    ids: MetaId[],
    operations: GenericModificationOperationNode[],
    isDryRun: boolean,
  ) {
    const metaList = ids.map((id) => this.getMetaById(id));

    operations.forEach((operation) => {
      metaList.forEach((meta) => {
        operation.apply(meta);
      });
    });

    if (isDryRun) {
      console.log('-------');
      console.log('DRY RUN');
      console.log('-------');
    } else {
      this.write(this.metadata);
    }
  }

  getIds(tagName: TagName, tagValueList: TagValueList): IdSet {
    if (tagValueList.length > 0 && this.config.secondaryIndexes.has(tagName)) {
      const pseudoTag = new Tag(tagName, tagValueList);

      const ids = pseudoTag.getSecondaryIndexKeys().flatMap((key) => {
        const set = this.metadata.secondaryIndex[key]?.ids ?? new IdSet();
        return [...set];
      });

      const result = new IdSet(ids);
      return result;
    }

    const result = this.metadata.primaryIndex[tagName]?.ids ?? new IdSet();
    return result;
  }

  getMetaById(id: string): Meta {
    const meta = this.metadata.metaById[id];
    if (meta === undefined) {
      withExit(1, console.log, `Meta with id "${id}" does not exist`);
    }
    return meta;
  }

  hasMeta(id: string): boolean {
    const meta = this.metadata.metaById[id];
    return meta !== undefined;
  }

  rebuildIndexes() {
    const metaTags = Object.values(this.metadata.metaById).flatMap((meta) => {
      return meta.getAllTags().map((tag) => {
        return {
          meta,
          tag,
        };
      });
    });

    const oldPrimaryIndex = this.metadata.primaryIndex;
    this.metadata.primaryIndex = {};
    metaTags.forEach(({ meta, tag }) => {
      const indexValue =
        this.metadata.primaryIndex[tag.name] ?? new IndexValue('', new IdSet());

      indexValue.ids.add(meta.id);

      const description = oldPrimaryIndex[tag.name]?.description;
      if (description !== undefined) {
        indexValue.description = description;
      }

      oldPrimaryIndex[tag.name]?.description ?? undefined;
      this.metadata.primaryIndex[tag.name] = indexValue;
    });

    const oldSecondaryIndex = this.metadata.secondaryIndex;
    this.metadata.secondaryIndex = {};
    metaTags
      .filter(({ tag }) => this.config.secondaryIndexes.has(tag.name))
      .flatMap(({ meta, tag }) => {
        return tag.getSecondaryIndexKeys().map((secondaryKey) => {
          return {
            meta,
            tag,
            secondaryKey,
          };
        });
      })
      .forEach(({ meta, secondaryKey }) => {
        const indexValue =
          this.metadata.secondaryIndex[secondaryKey] ??
          new IndexValue('', new IdSet());

        indexValue.ids.add(meta.id);

        const description = oldSecondaryIndex[secondaryKey]?.description;
        if (description !== undefined) {
          indexValue.description = description;
        }

        this.metadata.secondaryIndex[secondaryKey] = indexValue;
      });

    this.write(this.metadata);
  }

  merge(metaList: Multiton<Meta>) {
    const [firstMeta, ...otherMetaList] = metaList;

    otherMetaList.forEach((meta) => {
      meta.getAllTags().forEach((tag) => {
        firstMeta.setTag(
          new Tag(tag.name, [
            ...(firstMeta.hasTag(tag.name)
              ? firstMeta.getTag(tag.name).getValueList()
              : []),
            ...tag.getValueList(),
          ]),
        );
      });
    });

    firstMeta.description = metaList
      .map((meta) => {
        const description = meta.description ?? '-------------------';
        return `${meta.id.replace('_', ':').replace(/(\d{2})(\d)-(\d)(\d{2})/, '$1-$2$3-$4')}\n${description}`;
      })
      .join('\n\n');

    otherMetaList.forEach((meta) => {
      meta.description =
        (meta.description !== undefined ? meta.description + '\n\n' : '') +
        `MERGED WITH ${firstMeta.filePath}`;
    });

    this.write(this.metadata);
  }
}
