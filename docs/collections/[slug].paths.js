/**
 * Paths generator for collection dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // Only generate pages for public collections in production build
      const publicCollections = db.prepare(`
        SELECT slug FROM collections WHERE public = 1
      `).all();

      console.log(`[Collections Paths] Generating ${publicCollections.length} collection pages`);

      // Return paths in format VitePress expects
      return publicCollections.map(collection => ({
        params: {
          slug: collection.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
