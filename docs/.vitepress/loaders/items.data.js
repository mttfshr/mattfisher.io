/**
 * Items Data Loader
 * Spec: 010-multi-type-creative-work
 * Task: T010-006
 *
 * VitePress data loader that provides items at build time.
 * In production: only public items
 * In development: all items (for preview and management)
 *
 * Usage in pages:
 * ```js
 * import { data as items } from '../.vitepress/loaders/items.data.js';
 *
 * // All items (all in dev, public only in prod)
 * const allItems = items;
 *
 * // Filter by type
 * const videos = items.filter(item => item.type === 'video');
 * const images = items.filter(item => item.type === 'image');
 * ```
 *
 * For checking environment in components, use:
 * ```js
 * import { useDevMode } from '@composables/useDevMode';
 * const { isDev } = useDevMode();
 * ```
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';

// Absolute path: relative paths resolve against this folder (breaks watch) or process cwd
const DB_PATH = fileURLToPath(new URL('../../../data/mattfisher.db', import.meta.url));

export default {
  /**
   * Load items based on environment
   * Dev mode: all items (for preview and management)
   * Build/Production mode: only public items
   *
   * Note: Data loaders run in Node.js context, not browser.
   * We use process.env.NODE_ENV which Vite sets appropriately.
   * This is equivalent to import.meta.env.DEV in client code.
   */
  load() {
    const db = new Database(DB_PATH, { readonly: true });

    // Detect environment: 'development' or 'production'
    // In dev server: process.env.NODE_ENV === 'development'
    // In build: process.env.NODE_ENV === 'production'
    const isDev = process.env.NODE_ENV === 'development';

    console.log(`[Items Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);

    const query = isDev
      ? 'SELECT * FROM items ORDER BY created_at DESC'
      : 'SELECT * FROM items WHERE public = 1 ORDER BY created_at DESC';

    const items = db.prepare(query).all();

    console.log(`[Items Loader] Loaded ${items.length} items (${isDev ? 'all' : 'public only'})`);

    db.close();

    // Parse JSON data field and convert public flag to boolean
    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  },

  /**
   * Watch for changes to items table
   * Reload when database changes (useful in dev mode)
   */
  watch: [DB_PATH]
};
