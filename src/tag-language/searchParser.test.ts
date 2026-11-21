import { describe, it, expect } from 'vitest';
import { parseSearch } from './searchParser';
import { HasTagNameOperationNode } from './nodes/search-nodes/lookup-operations/hasTagNameOperationNode';
import { HasAnyTagValueOperationNode } from './nodes/search-nodes/lookup-operations/hasAnyTagValueOperationNode';
import { HasAllTagValuesOperationNode } from './nodes/search-nodes/lookup-operations/hasAllTagValuesOperationNode';
import { SelectAllOperationNode } from './nodes/search-nodes/lookup-operations/selectAllOperationNode';
import { HasExactTagValuesOperationNode } from './nodes/search-nodes/lookup-operations/hasExactTagValuesOperationNode';
import { DifferenceOperationNode } from './nodes/search-nodes/set-operations/differenceOperationNode';
import { IntersectionOperationNode } from './nodes/search-nodes/set-operations/intersectionOperationNode';
import { UnionOperationNode } from './nodes/search-nodes/set-operations/unionOperationNode';

describe('searchParser', () => {
  describe('lookups', () => {
    it('parses select all', () => {
      const result = parseSearch('*');
      expect(result).toStrictEqual(new SelectAllOperationNode());
    });

    it('parses has tag name', () => {
      const result = parseSearch('a');
      expect(result).toStrictEqual(new HasTagNameOperationNode('a'));
    });

    describe('has any value', () => {
      it('parses a single value without ~', () => {
        const result = parseSearch('a:b');
        expect(result).toStrictEqual(
          new HasAnyTagValueOperationNode('a', ['b']),
        );
      });

      it('parses a single value with ~', () => {
        const result = parseSearch('a:~b');
        expect(result).toStrictEqual(
          new HasAnyTagValueOperationNode('a', ['b']),
        );
      });

      it('parses multiple values', () => {
        const result = parseSearch('a:~[b c d]');
        expect(result).toStrictEqual(
          new HasAnyTagValueOperationNode('a', ['b', 'c', 'd']),
        );
      });
    });

    describe('has all values', () => {
      it('parses a single value', () => {
        const result = parseSearch('a:^b');
        expect(result).toStrictEqual(
          new HasAllTagValuesOperationNode('a', ['b']),
        );
      });

      it('parses multiple values', () => {
        const result = parseSearch('a:^[b c d]');
        expect(result).toStrictEqual(
          new HasAllTagValuesOperationNode('a', ['b', 'c', 'd']),
        );
      });
    });

    describe('has exact values', () => {
      it('parses a single value', () => {
        const result = parseSearch('a:=b');
        expect(result).toStrictEqual(
          new HasExactTagValuesOperationNode('a', ['b']),
        );
      });

      it('parses multiple values', () => {
        const result = parseSearch('a:=[b c d]');
        expect(result).toStrictEqual(
          new HasExactTagValuesOperationNode('a', ['b', 'c', 'd']),
        );
      });
    });
  });

  describe('set operators', () => {
    describe('intersection', () => {
      it('parses the operator', () => {
        const result = parseSearch('a ^ b');
        expect(result).toStrictEqual(
          new IntersectionOperationNode(
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
        );
      });

      it('is left associative', () => {
        const result = parseSearch('a ^ b ^ c');
        expect(result).toStrictEqual(
          new IntersectionOperationNode(
            new IntersectionOperationNode(
              new HasTagNameOperationNode('a'),
              new HasTagNameOperationNode('b'),
            ),
            new HasTagNameOperationNode('c'),
          ),
        );
      });

      it('parses the overloaded "^" operator', () => {
        const result = parseSearch('a:^b ^ c:^d');
        expect(result).toStrictEqual(
          new IntersectionOperationNode(
            new HasAllTagValuesOperationNode('a', ['b']),
            new HasAllTagValuesOperationNode('c', ['d']),
          ),
        );
      });
    });

    describe('union', () => {
      it('parses the operator', () => {
        const result = parseSearch('a + b');
        expect(result).toStrictEqual(
          new UnionOperationNode(
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
        );
      });

      it('is left associative', () => {
        const result = parseSearch('a + b + c');
        expect(result).toStrictEqual(
          new UnionOperationNode(
            new UnionOperationNode(
              new HasTagNameOperationNode('a'),
              new HasTagNameOperationNode('b'),
            ),
            new HasTagNameOperationNode('c'),
          ),
        );
      });
    });

    describe('difference', () => {
      it('parses the operator', () => {
        const result = parseSearch('a - b');
        expect(result).toStrictEqual(
          new DifferenceOperationNode(
            // -
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
        );
      });

      it('is left associative', () => {
        const result = parseSearch('a - b - c');
        expect(result).toStrictEqual(
          new DifferenceOperationNode(
            new DifferenceOperationNode(
              new HasTagNameOperationNode('a'),
              new HasTagNameOperationNode('b'),
            ),
            new HasTagNameOperationNode('c'),
          ),
        );
      });
    });
  });

  describe('precedence', () => {
    it('( ^ + - )', () => {
      const result = parseSearch('a ^ b + c - d');
      expect(result).toStrictEqual(
        new DifferenceOperationNode(
          new UnionOperationNode(
            new IntersectionOperationNode(
              new HasTagNameOperationNode('a'),
              new HasTagNameOperationNode('b'),
            ),
            new HasTagNameOperationNode('c'),
          ),
          new HasTagNameOperationNode('d'),
        ),
      );
    });

    it('( ^ - + )', () => {
      const result = parseSearch('a ^ b - c + d');
      expect(result).toStrictEqual(
        new UnionOperationNode(
          new DifferenceOperationNode(
            new IntersectionOperationNode(
              new HasTagNameOperationNode('a'),
              new HasTagNameOperationNode('b'),
            ),
            new HasTagNameOperationNode('c'),
          ),
          new HasTagNameOperationNode('d'),
        ),
      );
    });

    it('( + ^ - )', () => {
      const result = parseSearch('a + b ^ c - d');
      expect(result).toStrictEqual(
        new DifferenceOperationNode(
          new UnionOperationNode(
            new HasTagNameOperationNode('a'),
            new IntersectionOperationNode(
              new HasTagNameOperationNode('b'),
              new HasTagNameOperationNode('c'),
            ),
          ),
          new HasTagNameOperationNode('d'),
        ),
      );
    });

    it('( + - ^ )', () => {
      const result = parseSearch('a + b - c ^ d');
      expect(result).toStrictEqual(
        new DifferenceOperationNode(
          new UnionOperationNode(
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
          new IntersectionOperationNode(
            new HasTagNameOperationNode('c'),
            new HasTagNameOperationNode('d'),
          ),
        ),
      );
    });

    it('( - ^ + )', () => {
      const result = parseSearch('a - b ^ c + d');
      expect(result).toStrictEqual(
        new UnionOperationNode(
          new DifferenceOperationNode(
            new HasTagNameOperationNode('a'),
            new IntersectionOperationNode(
              new HasTagNameOperationNode('b'),
              new HasTagNameOperationNode('c'),
            ),
          ),
          new HasTagNameOperationNode('d'),
        ),
      );
    });

    it('( - + ^ )', () => {
      const result = parseSearch('a - b + c ^ d');
      expect(result).toStrictEqual(
        new UnionOperationNode(
          new DifferenceOperationNode(
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
          new IntersectionOperationNode(
            new HasTagNameOperationNode('c'),
            new HasTagNameOperationNode('d'),
          ),
        ),
      );
    });
  });

  describe('parentheses', () => {
    it('parses parenthesis', () => {
      const result = parseSearch('(a)');
      expect(result).toStrictEqual(new HasTagNameOperationNode('a'));
    });

    it('parses parenthesis precedence', () => {
      const result = parseSearch('(a - b) ^ (c + d)');
      expect(result).toStrictEqual(
        new IntersectionOperationNode(
          new DifferenceOperationNode(
            new HasTagNameOperationNode('a'),
            new HasTagNameOperationNode('b'),
          ),
          new UnionOperationNode(
            new HasTagNameOperationNode('c'),
            new HasTagNameOperationNode('d'),
          ),
        ),
      );
    });

    it('parses nested parenthesis precedence', () => {
      const result = parseSearch('(a + (b - c) + d)');
      expect(result).toStrictEqual(
        new UnionOperationNode(
          new UnionOperationNode(
            new HasTagNameOperationNode('a'),
            new DifferenceOperationNode(
              new HasTagNameOperationNode('b'),
              new HasTagNameOperationNode('c'),
            ),
          ),
          new HasTagNameOperationNode('d'),
        ),
      );
    });
  });
});
