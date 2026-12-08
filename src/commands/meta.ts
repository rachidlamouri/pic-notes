import { assertIsDefined } from '../utils/undefined/isDefined';
import type {
  MetaJson,
  SecondaryIndexKey,
  TagMapJson,
  TagName,
  TagValue,
  TagValueList,
} from './metaSchema';

class TagValueSet extends Set<string> {}

export class Tag {
  name: TagName;
  private valueSet: TagValueSet;

  constructor(name: TagName, valueList: TagValueList) {
    this.name = name;
    this.valueSet = new TagValueSet(valueList);
  }

  rename(newName: TagName) {
    this.name = newName;
  }

  isEqual(tag: Tag) {
    return (
      this.valueCount === tag.valueCount &&
      this.getValueList().every((value) => tag.hasValue(value))
    );
  }

  hasValue(value: TagValue) {
    return this.valueSet.has(value);
  }

  addToValueSet(value: TagValue) {
    this.valueSet.add(value);
  }

  removeFromValueSet(value: TagValue) {
    this.valueSet.delete(value);
  }

  get valueCount(): number {
    return this.valueSet.size;
  }

  getValueList() {
    return [...this.valueSet];
  }

  static buildSecondaryIndexKey(
    tagName: TagName,
    tagValue: TagValue,
  ): SecondaryIndexKey {
    return `${tagName}:${tagValue}`;
  }

  getSecondaryIndexKeys(): SecondaryIndexKey[] {
    return this.getValueList().map((value): SecondaryIndexKey => {
      return Tag.buildSecondaryIndexKey(this.name, value);
    });
  }
}

export class TagMap extends Map<TagName, Tag> {
  static fromJson(tagMapJson: TagMapJson): TagMap {
    const jsonEntries = Object.entries(tagMapJson);
    const entries = jsonEntries.map(([tagName, tagValueList]) => {
      const tag = new Tag(tagName, tagValueList);
      return [tagName, tag] as const;
    });
    return new TagMap(entries);
  }
}

type MetaInput = {
  id: string;
  filePath: string;
  tagMap: TagMap;
  description: string | undefined;
};
export class Meta implements MetaInput {
  id: string;
  filePath: string;
  tagMap: TagMap;
  description: string | undefined;

  constructor({ id, filePath, tagMap, description }: MetaInput) {
    this.id = id;
    this.filePath = filePath;
    this.tagMap = tagMap;
    this.description = description;
  }

  hasTag(tagName: string): boolean {
    return this.tagMap.has(tagName);
  }

  getTag(tagName: TagName): Tag {
    const tag = this.tagMap.get(tagName);
    assertIsDefined(tag, `Meta does not have a tag named ${tagName}`);
    return tag;
  }

  getAllTags(): Tag[] {
    return [...this.tagMap.values()];
  }

  setTag(tag: Tag) {
    this.tagMap.set(tag.name, tag);
  }

  removeTag(tagName: TagName): void {
    this.tagMap.delete(tagName);
  }

  get hasDescription(): boolean {
    return this.description !== undefined;
  }

  setDescription(description: string | undefined) {
    this.description = description;
  }

  toJson(): MetaJson {
    const tagMapJson: TagMapJson = Object.fromEntries(
      [...this.tagMap.values()].map((tag) => {
        const sortedValueList = tag
          .getValueList()
          .toSorted((valueA, valueB) => {
            return valueA.localeCompare(valueB);
          });
        return [tag.name, sortedValueList];
      }),
    );

    const metaJson: MetaJson = {
      id: this.id,
      filePath: this.filePath,
      tagMap: tagMapJson,
      description: this.description,
    };

    return metaJson;
  }

  static fromJson(metaJson: MetaJson): Meta {
    const {
      id,
      filePath,
      description,
      tagSet: tagSetJson,
      tagMap: tagMapJson,
    } = metaJson;

    let tagMapEntryInputs: [TagName, TagValueList][];
    if (tagMapJson !== undefined) {
      tagMapEntryInputs = Object.entries(tagMapJson).map(
        ([tagName, tagValueList]) => {
          return [tagName, tagValueList];
        },
      );
    } else if (tagSetJson !== undefined) {
      tagMapEntryInputs = tagSetJson.map((element) => {
        let tagName: TagName;
        let tagValueList: TagValueList;

        if (typeof element === 'string') {
          tagName = element;
          tagValueList = [];
        } else {
          tagName = element[0];
          tagValueList = [element[1]];
        }

        return [tagName, tagValueList];
      });
    } else {
      tagMapEntryInputs = [];
    }

    const tagMap = new TagMap(
      tagMapEntryInputs.map(([tagName, tagValueList]) => {
        const tag = new Tag(tagName, tagValueList);
        return [tagName, tag];
      }),
    );

    return new Meta({
      id,
      filePath,
      tagMap,
      description,
    });
  }
}
