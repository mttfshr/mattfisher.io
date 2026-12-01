/**
 * Log Data Loader
 * Spec: 005-microblog-chronological-view
 *
 * VitePress data loader that provides log entries (type='log') at build time.
 * In production: only public log entries
 * In development: all log entries (for preview and management)
 *
 * Usage in pages:
 * ```js
 * import { data as logData } from '../.vitepress/loaders/log.data.js';
 *
 * // Access log entries array (reverse chronological order)
 * const entries = logData.entries;
 *
 * // Access metadata about the load
 * const meta = logData.meta;
 * // meta.loadMode: 'development' | 'production'
 * // meta.isDevelopment: boolean
 * // meta.includesPrivate: boolean (true in dev, false in prod)
 * // meta.count: number of log entries loaded
 * // meta.hasMore: boolean (true if more entries exist beyond limit)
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
   * Load log entries based on environment
   * Dev mode: all log entries (for preview and management)
   * Build/Production mode: only public log entries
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

    console.log(`[Log Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);

    // Filter by type='log' and apply public filter in production
    // Sort by created_at DESC for reverse chronological order (newest first)
    const query = isDev
      ? `SELECT * FROM items WHERE type = 'log' ORDER BY created_at DESC`
      : `SELECT * FROM items WHERE type = 'log' AND public = 1 ORDER BY created_at DESC`;

    const entries = db.prepare(query).all();

    console.log(`[Log Loader] Loaded ${entries.length} log entries (${isDev ? 'all' : 'public only'})`);

    db.close();

    // Parse JSON data field and convert boolean
    // Extract commonly used fields from data JSON for convenience
    const parsedEntries = entries.map(entry => {
      const data = entry.data ? JSON.parse(entry.data) : {};

      return {
        ...entry,
        data,
        public: Boolean(entry.public),
        // Extract content and excerpt for convenience
        content: data.content || '',
        excerpt: data.excerpt || (data.content ? data.content.substring(0, 200) : ''),
        publish_date: data.publish_date || entry.created_at
      };
    });

    // Return entries with metadata about load context
    // Components can check this to understand what data they have
    return {
      entries: parsedEntries,
      meta: {
        loadMode: isDev ? 'development' : 'production',
        isDevelopment: isDev,
        includesPrivate: isDev,
        count: parsedEntries.length,
        // For future pagination support
        hasMore: false  // Can be enhanced later to check if more entries exist
      }
    };
  },

  /**
   * Watch for changes to items table
   * Reload when database changes (useful in dev mode)
   */
  watch: [DB_PATH]
};
