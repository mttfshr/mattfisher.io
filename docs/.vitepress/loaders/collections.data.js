/**
 * Collections Data Loader
 * Spec: 007-collection-visibility-model
 * 
 * VitePress data loader that provides collections at build time.
 * In production: only public collections
 * In development: all collections (for preview and management)
 * 
 * Usage in pages:
 * ```js
 * import { data as collectionsData } from '../.vitepress/loaders/collections.data.js';
 * 
 * // Access collections array
 * const collections = collectionsData.collections;
 * 
 * // Access metadata about the load
 * const meta = collectionsData.meta;
 * // meta.loadMode: 'development' | 'production'
 * // meta.isDevelopment: boolean
 * // meta.includesPrivate: boolean (true in dev, false in prod)
 * // meta.count: number of collections loaded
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
   * Load collections based on environment
   * Dev mode: all collections (for preview and management)
   * Build/Production mode: only public collections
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
    
    console.log(`[Collections Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);
    
    const query = isDev 
      ? 'SELECT * FROM collections ORDER BY created_at DESC'
      : 'SELECT * FROM collections WHERE public = 1 ORDER BY created_at DESC';
    
    const collections = db.prepare(query).all();
    
    console.log(`[Collections Loader] Loaded ${collections.length} collections (${isDev ? 'all' : 'public only'})`);
    
    db.close();
    
    // Parse JSON fields and convert boolean
    const parsedCollections = collections.map(collection => ({
      ...collection,
      tag_query: JSON.parse(collection.tag_query),
      data: collection.data ? JSON.parse(collection.data) : {},
      public: Boolean(collection.public)
    }));
    
    // Return collections with metadata about load context
    // Components can check this to understand what data they have
    return {
      collections: parsedCollections,
      meta: {
        loadMode: isDev ? 'development' : 'production',
        isDevelopment: isDev,
        includesPrivate: isDev,
        count: parsedCollections.length
      }
    };
  },

  /**
   * Watch for changes to collections table
   */
  watch: [DB_PATH]
};
