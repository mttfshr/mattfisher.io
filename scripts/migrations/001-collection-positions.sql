-- Migration: 001-collection-positions
-- Purpose: Spatial X/Y coordinates for items within collections
-- Spec: 001 (Idea-Space Explorer)
-- Created: 2025-10-26

CREATE TABLE IF NOT EXISTS collection_positions (
  -- Composite primary key
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  
  -- Spatial coordinates
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,
  
  PRIMARY KEY (collection_id, item_id),
  
  -- Foreign keys with CASCADE delete
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_collection_positions_collection ON collection_positions(collection_id);
CREATE INDEX IF NOT EXISTS idx_collection_positions_item ON collection_positions(item_id);
