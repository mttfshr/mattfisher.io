/**
 * Notes Data Loader
 * Spec: 011-notes
 *
 * VitePress data loader that provides notes (type='note') at build time.
 * In production: only public notes
 * In development: all notes (for preview and management)
 *
 * KEY DIFFERENCE FROM LOG: Sorts by updated_at (most recent edits first)
 * rather than created_at (chronological). Notes are living documents.
 *
 * Usage in pages:
 * ```js
 * import { data as notesData } from '../.vitepress/loaders/notes.data.js';
 *
 * // Access notes array (sorted by last modified)
 * const notes = notesData.notes;
 *
 * // Access metadata about the load
 * const meta = notesData.meta;
 * // meta.loadMode: 'development' | 'production'
 * // meta.isDevelopment: boolean
 * // meta.includesPrivate: boolean (true in dev, false in prod)
 * // meta.count: number of notes loaded
 * // meta.lastModified: most recent updated_at timestamp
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
   * Load notes based on environment
   * Dev mode: all notes (for preview and management)
   * Build/Production mode: only public notes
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

    console.log(`[Notes Loader] Mode: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);

    // Filter by type='note' and apply public filter in production
    // Sort by updated_at DESC (most recently modified first - living documents!)
    const query = isDev
      ? `SELECT * FROM items WHERE type = 'note' ORDER BY updated_at DESC`
      : `SELECT * FROM items WHERE type = 'note' AND public = 1 ORDER BY updated_at DESC`;

    const notes = db.prepare(query).all();

    console.log(`[Notes Loader] Loaded ${notes.length} notes (${isDev ? 'all' : 'public only'})`);

    db.close();

    // Parse JSON data field and convert boolean
    // Extract commonly used fields from data JSON for convenience
    const parsedNotes = notes.map(note => {
      const data = note.data ? JSON.parse(note.data) : {};

      return {
        ...note,
        data,
        public: Boolean(note.public),
        // Extract content and excerpt for convenience
        content: data.content || '',
        excerpt: data.excerpt || (data.content ? data.content.substring(0, 200) : ''),
        tags: data.tags || []
      };
    });

    // Find most recent modification date
    const lastModified = parsedNotes.length > 0 ? parsedNotes[0].updated_at : null;

    // Return notes with metadata about load context
    // Components can check this to understand what data they have
    return {
      notes: parsedNotes,
      meta: {
        loadMode: isDev ? 'development' : 'production',
        isDevelopment: isDev,
        includesPrivate: isDev,
        count: parsedNotes.length,
        lastModified // Most recently modified note
      }
    };
  },

  /**
   * Watch for changes to items table
   * Reload when database changes (useful in dev mode)
   */
  watch: [DB_PATH]
};
