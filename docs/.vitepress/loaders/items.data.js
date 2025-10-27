/**
 * Items Data Loader
 * Spec: 010-multi-type-creative-work
 * Task: T010-006
 * 
 * VitePress data loader that provides public items at build time.
 * This ensures only public items are included in the static site build.
 * 
 * Usage in pages:
 * ```js
 * import { data as items } from '../.vitepress/loaders/items.data.js';
 * 
 * // All public items
 * const allItems = items;
 * 
 * // Filter by type
 * const videos = items.filter(item => item.type === 'video');
 * const images = items.filter(item => item.type === 'image');
 * ```
 */

import Database from 'better-sqlite3';

export default {
  /**
   * Load all public items for Show mode
   * This runs at build time and only includes public items
   */
  load() {
    const db = new Database('data/mattfisher.db');
    
    const items = db.prepare(`
      SELECT * FROM items
      WHERE public = 1
      ORDER BY created_at DESC
    `).all();
    
    db.close();
    
    // Parse JSON data field and convert public flag to boolean
    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  }
};
