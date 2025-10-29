/**
 * Unit tests for Collection Service
 * Tests tag query evaluation and validation
 */

import { describe, it, expect } from 'vitest';
import { 
  evaluateTagQuery, 
  validateTagQueryAST 
} from '../../../docs/.vitepress/services/collectionService.js';

describe('evaluateTagQuery', () => {
  describe('simple tag queries', () => {
    it('should match when tag is present', () => {
      const itemTags = ['music', 'jazz', 'live'];
      const query = { type: 'tag', value: 'music' };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should not match when tag is absent', () => {
      const itemTags = ['music', 'jazz', 'live'];
      const query = { type: 'tag', value: 'classical' };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(false);
    });

    it('should be case-insensitive', () => {
      const itemTags = ['Music', 'JAZZ', 'live'];
      const query = { type: 'tag', value: 'music' };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should handle empty tag arrays', () => {
      const itemTags = [];
      const query = { type: 'tag', value: 'music' };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(false);
    });
  });

  describe('AND operator', () => {
    it('should match when all operands match', () => {
      const itemTags = ['music', 'jazz', 'live'];
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          { type: 'tag', value: 'jazz' }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should not match when any operand fails', () => {
      const itemTags = ['music', 'jazz', 'live'];
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          { type: 'tag', value: 'classical' }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(false);
    });

    it('should handle single operand', () => {
      const itemTags = ['music'];
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });
  });

  describe('OR operator', () => {
    it('should match when at least one operand matches', () => {
      const itemTags = ['music', 'rock'];
      const query = {
        operator: 'OR',
        operands: [
          { type: 'tag', value: 'jazz' },
          { type: 'tag', value: 'rock' }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should not match when no operands match', () => {
      const itemTags = ['music', 'rock'];
      const query = {
        operator: 'OR',
        operands: [
          { type: 'tag', value: 'jazz' },
          { type: 'tag', value: 'classical' }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(false);
    });
  });

  describe('NOT operator', () => {
    it('should match when operand does NOT match', () => {
      const itemTags = ['music', 'rock'];
      const query = {
        operator: 'NOT',
        operand: { type: 'tag', value: 'jazz' }
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should not match when operand matches', () => {
      const itemTags = ['music', 'jazz'];
      const query = {
        operator: 'NOT',
        operand: { type: 'tag', value: 'jazz' }
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(false);
    });
  });

  describe('nested queries', () => {
    it('should handle OR inside AND', () => {
      const itemTags = ['music', 'jazz', 'live'];
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          {
            operator: 'OR',
            operands: [
              { type: 'tag', value: 'jazz' },
              { type: 'tag', value: 'classical' }
            ]
          }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });

    it('should handle complex nested query', () => {
      // Query: music AND (jazz OR (live AND NOT studio))
      const itemTags = ['music', 'live', 'performance'];
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          {
            operator: 'OR',
            operands: [
              { type: 'tag', value: 'jazz' },
              {
                operator: 'AND',
                operands: [
                  { type: 'tag', value: 'live' },
                  {
                    operator: 'NOT',
                    operand: { type: 'tag', value: 'studio' }
                  }
                ]
              }
            ]
          }
        ]
      };
      
      expect(evaluateTagQuery(itemTags, query)).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle invalid itemTags gracefully', () => {
      expect(evaluateTagQuery(null, { type: 'tag', value: 'music' })).toBe(false);
      expect(evaluateTagQuery(undefined, { type: 'tag', value: 'music' })).toBe(false);
      expect(evaluateTagQuery('not-array', { type: 'tag', value: 'music' })).toBe(false);
    });

    it('should handle invalid queryAST gracefully', () => {
      expect(evaluateTagQuery(['music'], null)).toBe(false);
      expect(evaluateTagQuery(['music'], undefined)).toBe(false);
      expect(evaluateTagQuery(['music'], 'not-object')).toBe(false);
    });

    it('should handle malformed operators', () => {
      const itemTags = ['music'];
      
      // AND without operands
      expect(evaluateTagQuery(itemTags, { operator: 'AND' })).toBe(false);
      
      // NOT without operand
      expect(evaluateTagQuery(itemTags, { operator: 'NOT' })).toBe(false);
      
      // Unknown operator
      expect(evaluateTagQuery(itemTags, { operator: 'XOR', operands: [] })).toBe(false);
    });
  });
});

describe('validateTagQueryAST', () => {
  describe('simple tag queries', () => {
    it('should validate correct tag query', () => {
      const result = validateTagQueryAST({ type: 'tag', value: 'music' });
      expect(result.valid).toBe(true);
    });

    it('should reject tag query without value', () => {
      const result = validateTagQueryAST({ type: 'tag' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('value');
    });

    it('should reject tag query with empty value', () => {
      const result = validateTagQueryAST({ type: 'tag', value: '  ' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('empty');
    });
  });

  describe('AND operator', () => {
    it('should validate correct AND query', () => {
      const result = validateTagQueryAST({
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          { type: 'tag', value: 'jazz' }
        ]
      });
      expect(result.valid).toBe(true);
    });

    it('should reject AND without operands', () => {
      const result = validateTagQueryAST({ operator: 'AND' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('operands');
    });

    it('should reject AND with empty operands', () => {
      const result = validateTagQueryAST({ operator: 'AND', operands: [] });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at least one');
    });

    it('should reject AND with invalid operand', () => {
      const result = validateTagQueryAST({
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          { type: 'tag' } // Missing value
        ]
      });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('operand 1');
    });
  });

  describe('OR operator', () => {
    it('should validate correct OR query', () => {
      const result = validateTagQueryAST({
        operator: 'OR',
        operands: [
          { type: 'tag', value: 'jazz' },
          { type: 'tag', value: 'rock' }
        ]
      });
      expect(result.valid).toBe(true);
    });

    it('should reject OR without operands', () => {
      const result = validateTagQueryAST({ operator: 'OR' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('operands');
    });
  });

  describe('NOT operator', () => {
    it('should validate correct NOT query', () => {
      const result = validateTagQueryAST({
        operator: 'NOT',
        operand: { type: 'tag', value: 'classical' }
      });
      expect(result.valid).toBe(true);
    });

    it('should reject NOT without operand', () => {
      const result = validateTagQueryAST({ operator: 'NOT' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('operand');
    });

    it('should reject NOT with invalid operand', () => {
      const result = validateTagQueryAST({
        operator: 'NOT',
        operand: { type: 'tag' } // Missing value
      });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('NOT operand');
    });
  });

  describe('nested queries', () => {
    it('should validate deeply nested query', () => {
      const result = validateTagQueryAST({
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          {
            operator: 'OR',
            operands: [
              { type: 'tag', value: 'jazz' },
              {
                operator: 'NOT',
                operand: { type: 'tag', value: 'classical' }
              }
            ]
          }
        ]
      });
      expect(result.valid).toBe(true);
    });

    it('should reject nested query with invalid inner operand', () => {
      const result = validateTagQueryAST({
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          {
            operator: 'OR',
            operands: [
              { type: 'tag', value: 'jazz' },
              { type: 'invalid' } // Invalid type
            ]
          }
        ]
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should reject null or undefined', () => {
      expect(validateTagQueryAST(null).valid).toBe(false);
      expect(validateTagQueryAST(undefined).valid).toBe(false);
    });

    it('should reject non-object', () => {
      expect(validateTagQueryAST('string').valid).toBe(false);
      expect(validateTagQueryAST(123).valid).toBe(false);
    });

    it('should reject unknown structure', () => {
      const result = validateTagQueryAST({ unknown: 'field' });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Unknown');
    });
  });
});
