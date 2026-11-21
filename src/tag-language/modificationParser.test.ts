import { describe, it, expect } from 'vitest';
import { parseModification } from './modificationParser';
import { AddTagOperationNode } from './nodes/modification-nodes/addTagOperationNode';
import { SoftSetValueOperationNode } from './nodes/modification-nodes/softSetValueOperationNode';
import { HardSetValueOperationNode } from './nodes/modification-nodes/hardSetValueOperationNode';
import { ModificationExpressionNode } from './nodes/modification-nodes/modificationExpressionNode';
import { RemoveTagOperationNode } from './nodes/modification-nodes/removeTagOperationNode';
import { AddValueOperationNode } from './nodes/modification-nodes/addValueOperationNode';
import { RemoveValueOperationNode } from './nodes/modification-nodes/removeValueOperationNode';
import { AddDescriptionOperationNode } from './nodes/modification-nodes/addDescriptionOperationNode';
import { RemoveDescriptionOperationNode } from './nodes/modification-nodes/removeDescriptionOperationNode';

describe('modificationParser', () => {
  it('parses an empty expression', () => {
    const result = parseModification('  ');
    expect(result).toStrictEqual(new ModificationExpressionNode([]));
  });

  it('parses an add tag operation', () => {
    const result = parseModification('a');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([new AddTagOperationNode('a')]),
    );
  });

  it('parses a remove tag operation', () => {
    const result = parseModification('-a');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([new RemoveTagOperationNode('a')]),
    );
  });

  it('parses a soft set value operation with value', () => {
    const result = parseModification('a:b');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([
        new SoftSetValueOperationNode('a', ['b']),
      ]),
    );
  });

  it('parses a hard set value operation with value', () => {
    const result = parseModification('a:=b');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([
        new HardSetValueOperationNode('a', ['b']),
      ]),
    );
  });

  it('parses an add value operation', () => {
    const result = parseModification('a:+b');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([new AddValueOperationNode('a', ['b'])]),
    );
  });

  it('parses a remove value operation', () => {
    const result = parseModification('a:-b');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([
        new RemoveValueOperationNode('a', ['b']),
      ]),
    );
  });

  it('parses an add description operation', () => {
    const result = parseModification('#abc');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([new AddDescriptionOperationNode('abc')]),
    );
  });

  it('parses a remove description operation', () => {
    const result = parseModification('-#');
    expect(result).toStrictEqual(
      new ModificationExpressionNode([new RemoveDescriptionOperationNode()]),
    );
  });

  it('parses multiple operations', () => {
    const result = parseModification(
      'a b:c d:=e -f g:-h i:+j #the description',
    );
    expect(result).toStrictEqual(
      new ModificationExpressionNode([
        new AddTagOperationNode('a'),
        new SoftSetValueOperationNode('b', ['c']),
        new HardSetValueOperationNode('d', ['e']),
        new RemoveTagOperationNode('f'),
        new RemoveValueOperationNode('g', ['h']),
        new AddValueOperationNode('i', ['j']),
        new AddDescriptionOperationNode('the description'),
      ]),
    );
  });
});
