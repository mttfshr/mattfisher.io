/**
 * Migration: Create items table
 * Spec: 010-multi-type-creative-work
 * Task: T010-001
 * 
 * Creates the foundation table for all content types in the system.
 */

export function up(db) {
  db.exec(`
    CREATE TABLE items (
      -- Core fields
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN (
        'video',       -- Creative work: videos (Vimeo)
        'image',       -- Creative work: images
        'sound',       -- Creative work: audio clips
        'interactive', -- Creative work: p5.js, WebGL
        'post',        -- Creative work: polished writing
        'note',        -- Creative work: rough notes
        'pin',         -- Research: bookmarks
        'log'          -- Microblog: chronological entries
      )),
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,  -- URL-friendly identifier
      data TEXT NOT NULL,         -- JSON: type-specific metadata
      public BOOLEAN DEFAULT 0,   -- Visibility: 0=private, 1=public
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    
    -- Indexes for common queries
    CREATE INDEX idx_items_type ON items(type);
    CREATE INDEX idx_items_slug ON items(slug);
    CREATE INDEX idx_items_public ON items(public);
    CREATE INDEX idx_items_created ON items(created_at DESC);
    CREATE INDEX idx_items_updated ON items(updated_at DESC);
    CREATE INDEX idx_items_type_public ON items(type, public);
    
    -- Trigger for automatic updated_at timestamp
    CREATE TRIGGER items_updated_at
    AFTER UPDATE ON items
    FOR EACH ROW
    BEGIN
      UPDATE items SET updated_at = datetime('now') WHERE id = OLD.id;
    END;
  `);
  
  console.log('✓ Created items table with indexes and triggers');
}

export function down(db) {
  db.exec(`
    DROP TRIGGER IF EXISTS items_updated_at;
    DROP TABLE IF EXISTS items;
  `);
  
  console.log('✓ Dropped items table');
}
