/**
 * Paths generator for item dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // Only generate pages for public items in production build
      const publicItems = db.prepare(`
        SELECT slug FROM items WHERE public = 1
      `).all();

      console.log(`[Items Paths] Generating ${publicItems.length} item pages`);

      // Return paths in format VitePress expects
      return publicItems.map(item => ({
        params: {
          slug: item.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
