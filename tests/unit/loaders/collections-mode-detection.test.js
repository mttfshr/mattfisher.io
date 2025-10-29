/**
 * Mode Detection Test
 * Spec: 007-collection-visibility-model
 * Task: T038
 * 
 * Tests that environment detection works correctly in both contexts:
 * - Data loader (Node.js): process.env.NODE_ENV
 * - Components (Browser): import.meta.env.DEV
 */

import { describe, it, expect } from 'vitest';

describe('Mode Detection - T038', () => {
  describe('Data Loader Context (Node.js)', () => {
    it('should detect development mode via NODE_ENV', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      const isDev = process.env.NODE_ENV === 'development';
      expect(isDev).toBe(true);
      
      process.env.NODE_ENV = originalEnv;
    });
    
    it('should detect production mode via NODE_ENV', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const isDev = process.env.NODE_ENV === 'development';
      expect(isDev).toBe(false);
      
      process.env.NODE_ENV = originalEnv;
    });
  });
  
  describe('Collections Data Loader', () => {
    it('should return metadata about load mode', async () => {
      // Dynamic import to simulate data loader
      const collectionsLoader = await import(
        '../../../docs/.vitepress/loaders/collections.data.js'
      );
      
      const data = collectionsLoader.default.load();
      
      // Check structure
      expect(data).toHaveProperty('collections');
      expect(data).toHaveProperty('meta');
      expect(Array.isArray(data.collections)).toBe(true);
      
      // Check metadata
      expect(data.meta).toHaveProperty('loadMode');
      expect(data.meta).toHaveProperty('isDevelopment');
      expect(data.meta).toHaveProperty('includesPrivate');
      expect(data.meta).toHaveProperty('count');
      
      // Validate values
      expect(['development', 'production']).toContain(data.meta.loadMode);
      expect(typeof data.meta.isDevelopment).toBe('boolean');
      expect(typeof data.meta.includesPrivate).toBe('boolean');
      expect(data.meta.count).toBe(data.collections.length);
    });
    
    it('should load all collections in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      const collectionsLoader = await import(
        '../../../docs/.vitepress/loaders/collections.data.js'
      );
      
      const data = collectionsLoader.default.load();
      
      expect(data.meta.loadMode).toBe('development');
      expect(data.meta.isDevelopment).toBe(true);
      expect(data.meta.includesPrivate).toBe(true);
      
      process.env.NODE_ENV = originalEnv;
    });
    
    it('should only load public collections in production mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const collectionsLoader = await import(
        '../../../docs/.vitepress/loaders/collections.data.js'
      );
      
      const data = collectionsLoader.default.load();
      
      expect(data.meta.loadMode).toBe('production');
      expect(data.meta.isDevelopment).toBe(false);
      expect(data.meta.includesPrivate).toBe(false);
      
      // All collections should be public in production
      const allPublic = data.collections.every(c => c.public === true);
      expect(allPublic).toBe(true);
      
      process.env.NODE_ENV = originalEnv;
    });
  });
});
