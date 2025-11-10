/**
 * Paths generator for item detail dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 *
 * Spec: 016-item-detail-pages
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // In dev mode: all items (for preview and management)
      // In build/production mode: only public items
      // Note: VitePress sets NODE_ENV, but in dev mode paths generation
      // may run before env is set. Generate all paths to be safe.
      const isDev = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;

      const query = isDev
        ? 'SELECT slug FROM items'
        : 'SELECT slug FROM items WHERE public = 1';

      const items = db.prepare(query).all();

      console.log(`[Item Paths] Generating ${items.length} item pages (${isDev ? 'dev mode - all' : 'prod mode - public only'})`);

      // Return paths in format VitePress expects
      return items.map(item => ({
        params: {
          slug: item.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
