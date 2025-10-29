/**
 * Paths generator for note dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 *
 * Spec: 011-notes
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // Only generate pages for public notes in production build
      // In dev mode this isn't used (dev server handles dynamic routes)
      const publicNotes = db.prepare(`
        SELECT slug FROM items WHERE type = 'note' AND public = 1
      `).all();

      console.log(`[Note Paths] Generating ${publicNotes.length} note pages`);

      // Return paths in format VitePress expects
      return publicNotes.map(note => ({
        params: {
          slug: note.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
