-- Migration 007: Collection Visibility Model
-- Adds missing indexes and creates collection_positions table
-- Schema source: DATABASE-SCHEMA.md (authoritative)

-- Add missing index on collections.public if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_collections_public ON collections(public);

-- Create collection_positions table for spatial integration
CREATE TABLE IF NOT EXISTS collection_positions (
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,
  
  PRIMARY KEY (collection_id, item_id),
  
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Indexes for collection_positions
CREATE INDEX IF NOT EXISTS idx_collection_positions_collection ON collection_positions(collection_id);
CREATE INDEX IF NOT EXISTS idx_collection_positions_item ON collection_positions(item_id);

-- Seed example public collection (if not exists)
INSERT OR IGNORE INTO collections (id, name, slug, description, tag_query, public) VALUES
  (1, 'Music Collection', 'music', 'All music-related items', '{"type": "tag", "value": "music"}', 1);

-- Verify
SELECT 'Migration 007 complete' as status;
SELECT 'Collections table: ' || COUNT(*) || ' rows' as info FROM collections;
SELECT 'Collection positions table created' as status;
