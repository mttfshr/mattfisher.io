-- Migration: 001-items-fts
-- Purpose: Full-text search index for items (title, description, tags)
-- Spec: 001 (Idea-Space Explorer)
-- Created: 2025-10-26
-- Updated: 2025-10-28 - Changed notes to description

-- Create FTS5 virtual table
CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(
  title,
  description,
  tags,
  tokenize='porter unicode61'
);

-- Populate with existing data
INSERT INTO items_fts(rowid, title, description, tags)
SELECT
  id,
  title,
  COALESCE(json_extract(data, '$.description'), ''),
  COALESCE((SELECT group_concat(value, ' ') FROM json_each(items.data, '$.tags')), '')
FROM items;

-- Trigger: Sync FTS index on INSERT
CREATE TRIGGER IF NOT EXISTS items_fts_insert
AFTER INSERT ON items
BEGIN
  INSERT INTO items_fts(rowid, title, description, tags)
  VALUES (
    new.id,
    new.title,
    COALESCE(json_extract(new.data, '$.description'), ''),
    COALESCE((SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags')), '')
  );
END;

-- Trigger: Sync FTS index on UPDATE
CREATE TRIGGER IF NOT EXISTS items_fts_update
AFTER UPDATE ON items
BEGIN
  DELETE FROM items_fts WHERE rowid = old.id;
  INSERT INTO items_fts(rowid, title, description, tags)
  VALUES (
    new.id,
    new.title,
    COALESCE(json_extract(new.data, '$.description'), ''),
    COALESCE((SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags')), '')
  );
END;

-- Trigger: Sync FTS index on DELETE
CREATE TRIGGER IF NOT EXISTS items_fts_delete
AFTER DELETE ON items
BEGIN
  DELETE FROM items_fts WHERE rowid = old.id;
END;
