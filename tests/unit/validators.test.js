/**
 * Unit tests for Type Validators
 * Spec: 010-multi-type-creative-work
 * Task: T010-018
 */

import { describe, it, expect } from 'vitest';
import { validators } from '../../docs/.vitepress/services/validators.js';

describe('validators', () => {
  describe('video validator', () => {
    it('validates complete video data', () => {
      const result = validators.video({
        vimeo_id: '123456',
        duration: 180,
        thumbnail: 'https://i.vimeocdn.com/video/123_640.jpg'
      });
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    it('requires vimeo_id', () => {
      const result = validators.video({
        duration: 180,
        thumbnail: 'url'
      });
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('vimeo_id required');
    });
    
    it('requires duration as number', () => {
      const result = validators.video({
        vimeo_id: '123',
        duration: 'not a number',
        thumbnail: 'url'
      });
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('duration must be number');
    });
    
    it('requires thumbnail', () => {
      const result = validators.video({
        vimeo_id: '123',
        duration: 180
      });
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('thumbnail URL required');
    });
  });


  describe('image validator', () => {
    it('validates complete image data', () => {
      const result = validators.image({
        image_url: 'https://example.com/img.jpg',
        width: 1920,
        height: 1080
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('requires image_url, width, and height', () => {
      const result = validators.image({});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('image_url required');
      expect(result.errors).toContain('width must be number');
      expect(result.errors).toContain('height must be number');
    });
  });

  describe('sound validator', () => {
    it('validates complete sound data', () => {
      const result = validators.sound({
        audio_url: 'https://example.com/audio.mp3',
        duration: 240
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('requires audio_url and duration', () => {
      const result = validators.sound({});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('audio_url required');
      expect(result.errors).toContain('duration must be number');
    });
  });

  describe('interactive validator', () => {
    it('validates complete interactive data', () => {
      const result = validators.interactive({
        embed_url: 'https://editor.p5js.org/user/full/123',
        interaction_type: 'p5.js'
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('requires embed_url and interaction_type', () => {
      const result = validators.interactive({});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('embed_url required');
      expect(result.errors).toContain('interaction_type required');
    });
  });

  describe('post validator', () => {
    it('validates post with content', () => {
      const result = validators.post({
        content: '# My Post\n\nSome content here'
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('requires content', () => {
      const result = validators.post({});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('content required');
    });
  });

  describe('note validator', () => {
    it('validates note with content', () => {
      const result = validators.note({
        content: 'Quick note'
      });
      
      expect(result.valid).toBe(true);
    });
  });

  describe('pin validator', () => {
    it('validates pin with source_url', () => {
      const result = validators.pin({
        source_url: 'https://example.com/article'
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('requires source_url', () => {
      const result = validators.pin({});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('source_url required');
    });
  });

  describe('log validator', () => {
    it('validates log with content', () => {
      const result = validators.log({
        content: 'Daily log entry'
      });
      
      expect(result.valid).toBe(true);
    });
  });

  describe('validateItem', () => {
    it('validates item by type', () => {
      const result = validators.validateItem('video', {
        vimeo_id: '123',
        duration: 180,
        thumbnail: 'url'
      });
      
      expect(result.valid).toBe(true);
    });
    
    it('rejects unknown type', () => {
      const result = validators.validateItem('unknown', {});
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Unknown type: unknown');
    });
  });
});
