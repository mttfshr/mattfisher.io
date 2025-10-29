-- Migration: Add size column to collection_positions
-- Spec: 001-idea-space-explorer
-- Phase: 3B - Enhanced Interactions
-- Date: 2025-10-28

-- Add size column with default value
ALTER TABLE collection_positions
ADD COLUMN size INTEGER DEFAULT 150;

-- Update existing records to have default size
UPDATE collection_positions
SET size = 150
WHERE size IS NULL;

-- Verify migration
SELECT 'Migration complete: size column added to collection_positions' as status;
