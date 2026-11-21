import { describe, it, expect } from 'vitest';
import { tl } from './tagParser';

describe('tagParser', () => {
  it('parses a tag name', () => {
    const result = tl.tagName.tryParse('a');
    expect(result).toStrictEqual('a');
  });

  it('parses a single tag value', () => {
    const result = tl.tagValueUnit.tryParse('a');
    expect(result).toStrictEqual(['a']);
  });

  it('parses an empty value list', () => {
    const result = tl.tagValueUnit.tryParse('[]');
    expect(result).toStrictEqual([]);
  });

  it('parses a tag with a value list', () => {
    const result = tl.tagValueUnit.tryParse('[a b c]');
    expect(result).toStrictEqual(['a', 'b', 'c']);
  });

  it('parses a secondary index key', () => {
    const result = tl.secondaryIndexKey.tryParse('a:b');
    expect(result).toStrictEqual('a:b');
  });
});
