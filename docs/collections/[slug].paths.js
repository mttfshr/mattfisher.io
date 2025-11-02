/**
 * Paths generator for collection dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // In dev mode: all collections (for preview and management)
      // In build/production mode: only public collections
      const isDev = process.env.NODE_ENV === 'development';

      const query = isDev
        ? 'SELECT slug FROM collections'
        : 'SELECT slug FROM collections WHERE public = 1';

      const collections = db.prepare(query).all();

      console.log(`[Collections Paths] Generating ${collections.length} collection pages (${isDev ? 'all' : 'public only'})`);

      // Return paths in format VitePress expects
      return collections.map(collection => ({
        params: {
          slug: collection.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
