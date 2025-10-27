/**
 * Unit tests for Items Service
 * Spec: 010-multi-type-creative-work
 * Task: T010-018
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { itemsService } from '../../docs/.vitepress/services/items.js';

describe('itemsService', () => {
  let testDb;
  
  beforeEach(() => {
    // Use in-memory database for testing
    testDb = new Database(':memory:');
    
    // Create items table
    testDb.exec(`
      CREATE TABLE items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK(type IN (
          'video', 'image', 'sound', 'interactive',
          'post', 'note', 'pin', 'log'
        )),
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        data TEXT NOT NULL,
        public BOOLEAN DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      
      CREATE INDEX idx_items_type ON items(type);
      CREATE INDEX idx_items_slug ON items(slug);
      CREATE INDEX idx_items_public ON items(public);
    `);
  });
  
  afterEach(() => {
    if (testDb) testDb.close();
  });

  describe('create', () => {
    it('creates item with auto-generated slug', () => {
      const item = itemsService.create({
        type: 'video',
        title: 'My Test Video',
        data: { vimeo_id: '123456', duration: 180, thumbnail: 'url' },
        public: true
      });
      
      expect(item).toBeDefined();
      expect(item.slug).toBe('my-test-video');
      expect(item.type).toBe('video');
      expect(item.title).toBe('My Test Video');
      expect(item.public).toBe(true);
    });
    
    it('handles duplicate slugs with counter', () => {
      itemsService.create({
        type: 'video',
        title: 'Test',
        data: {},
        public: false
      });
      
      const item2 = itemsService.create({
        type: 'image',
        title: 'Test',
        data: {},
        public: false
      });
      
      expect(item2.slug).toBe('test-2');
    });
    
    it('accepts custom slug', () => {
      const item = itemsService.create({
        type: 'post',
        title: 'My Post',
        slug: 'custom-slug-here',
        data: { content: 'Hello' },
        public: true
      });
      
      expect(item.slug).toBe('custom-slug-here');
    });
    
    it('parses JSON data correctly', () => {
      const item = itemsService.create({
        type: 'image',
        title: 'Test Image',
        data: {
          image_url: 'https://example.com/img.jpg',
          width: 1920,
          height: 1080,
          tags: ['art', 'photography']
        },
        public: false
      });
      
      expect(item.data).toEqual({
        image_url: 'https://example.com/img.jpg',
        width: 1920,
        height: 1080,
        tags: ['art', 'photography']
      });
    });
  });

  describe('getById', () => {
    it('retrieves item by ID', () => {
      const created = itemsService.create({
        type: 'note',
        title: 'Test Note',
        data: { content: 'Hello world' },
        public: true
      });
      
      const retrieved = itemsService.getById(created.id);
      
      expect(retrieved).toBeDefined();
      expect(retrieved.id).toBe(created.id);
      expect(retrieved.title).toBe('Test Note');
      expect(retrieved.data.content).toBe('Hello world');
    });
    
    it('returns null for non-existent ID', () => {
      const item = itemsService.getById(999);
      expect(item).toBeNull();
    });
  });

  describe('getBySlug', () => {
    it('retrieves item by slug', () => {
      itemsService.create({
        type: 'sound',
        title: 'Audio Track',
        data: { audio_url: 'url', duration: 240 },
        public: true
      });
      
      const item = itemsService.getBySlug('audio-track');
      
      expect(item).toBeDefined();
      expect(item.slug).toBe('audio-track');
      expect(item.title).toBe('Audio Track');
    });
  });


  describe('getAll', () => {
    beforeEach(() => {
      // Create test items
      itemsService.create({ type: 'video', title: 'Video 1', data: {}, public: true });
      itemsService.create({ type: 'video', title: 'Video 2', data: {}, public: false });
      itemsService.create({ type: 'image', title: 'Image 1', data: {}, public: true });
      itemsService.create({ type: 'post', title: 'Post 1', data: { content: 'test' }, public: true });
    });
    
    it('returns all items', () => {
      const items = itemsService.getAll();
      expect(items).toHaveLength(4);
    });
    
    it('filters by type', () => {
      const videos = itemsService.getAll({ type: 'video' });
      expect(videos).toHaveLength(2);
      expect(videos.every(i => i.type === 'video')).toBe(true);
    });
    
    it('filters by public flag', () => {
      const publicItems = itemsService.getAll({ public: true });
      expect(publicItems).toHaveLength(3);
      expect(publicItems.every(i => i.public === true)).toBe(true);
    });
    
    it('filters by type AND public', () => {
      const publicVideos = itemsService.getAll({ type: 'video', public: true });
      expect(publicVideos).toHaveLength(1);
      expect(publicVideos[0].title).toBe('Video 1');
    });
  });

  describe('update', () => {
    it('updates item fields', () => {
      const item = itemsService.create({
        type: 'pin',
        title: 'Bookmark',
        data: { source_url: 'https://example.com' },
        public: false
      });
      
      const updated = itemsService.update(item.id, {
        title: 'Updated Bookmark',
        public: true
      });
      
      expect(updated.title).toBe('Updated Bookmark');
      expect(updated.public).toBe(true);
    });
    
    it('updates data field', () => {
      const item = itemsService.create({
        type: 'log',
        title: 'Log Entry',
        data: { content: 'Original' },
        public: true
      });
      
      const updated = itemsService.update(item.id, {
        data: { content: 'Updated content', tags: ['new'] }
      });
      
      expect(updated.data.content).toBe('Updated content');
      expect(updated.data.tags).toEqual(['new']);
    });
  });

  describe('delete', () => {
    it('deletes existing item', () => {
      const item = itemsService.create({
        type: 'interactive',
        title: 'Sketch',
        data: { embed_url: 'url', interaction_type: 'p5.js' },
        public: true
      });
      
      const deleted = itemsService.delete(item.id);
      expect(deleted).toBe(true);
      
      const retrieved = itemsService.getById(item.id);
      expect(retrieved).toBeNull();
    });
    
    it('returns false for non-existent item', () => {
      const deleted = itemsService.delete(999);
      expect(deleted).toBe(false);
    });
  });

  describe('countByType', () => {
    it('returns counts for each type', () => {
      itemsService.create({ type: 'video', title: 'V1', data: {}, public: true });
      itemsService.create({ type: 'video', title: 'V2', data: {}, public: true });
      itemsService.create({ type: 'image', title: 'I1', data: {}, public: true });
      
      const counts = itemsService.countByType();
      
      expect(counts.video).toBe(2);
      expect(counts.image).toBe(1);
    });
  });
});
