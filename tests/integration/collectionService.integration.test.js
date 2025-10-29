/**
 * Integration tests for Collection Service with real database
 */

import { describe, it, expect } from 'vitest';
import { 
  getItemsByTagQuery,
  getPublicCollections,
  getAllCollections,
  getCollectionBySlug
} from '../../docs/.vitepress/services/collectionService.js';

describe('Collection Service Integration', () => {
  describe('getItemsByTagQuery', () => {
    it('should get items matching simple tag query', () => {
      const query = { type: 'tag', value: 'music' };
      const items = getItemsByTagQuery(query);
      
      // Should find items
      expect(items.length).toBeGreaterThan(0);
      
      // All items should have 'music' tag
      items.forEach(item => {
        const data = JSON.parse(item.data);
        const tags = data.tags || [];
        expect(tags.map(t => t.toLowerCase())).toContain('music');
      });
    });

    it('should get items matching AND query', () => {
      const query = {
        operator: 'AND',
        operands: [
          { type: 'tag', value: 'music' },
          { type: 'tag', value: 'live' }
        ]
      };
      const items = getItemsByTagQuery(query);
      
      // All items should have both tags
      items.forEach(item => {
        const data = JSON.parse(item.data);
        const tags = data.tags.map(t => t.toLowerCase());
        expect(tags).toContain('music');
        expect(tags).toContain('live');
      });
    });

    it('should only return public items by default', () => {
      const query = { type: 'tag', value: 'music' };
      const items = getItemsByTagQuery(query);
      
      items.forEach(item => {
        expect(item.public).toBe(1);
      });
    });
  });

  describe('getPublicCollections', () => {
    it('should get only public collections', () => {
      const collections = getPublicCollections();
      
      expect(Array.isArray(collections)).toBe(true);
      
      collections.forEach(collection => {
        expect(collection.public).toBe(true);
        expect(collection.id).toBeDefined();
        expect(collection.name).toBeDefined();
        expect(collection.slug).toBeDefined();
        expect(collection.tag_query).toBeDefined();
        expect(typeof collection.tag_query).toBe('object');
      });
    });
  });

  describe('real collection queries', () => {
    it('should match items for "Live Performances" collection', () => {
      const collection = getCollectionBySlug('live-performances', { publicOnly: false });
      
      if (collection) {
        const items = getItemsByTagQuery(collection.tag_query);
        
        // Should find some items
        expect(items.length).toBeGreaterThan(0);
        
        // All should match the query
        items.forEach(item => {
          const data = JSON.parse(item.data);
          const tags = data.tags.map(t => t.toLowerCase());
          
          // Collection query is AND(live, performance)
          expect(tags).toContain('live');
          expect(tags).toContain('performance');
        });
      }
    });
  });
});
