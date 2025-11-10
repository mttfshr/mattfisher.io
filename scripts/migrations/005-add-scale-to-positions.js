#!/usr/bin/env node

/**
 * Migration 005: Add scale column to collection_positions
 *
 * Adds scale column to support variable sizing while preserving aspect ratios.
 * The aspect ratio comes from item.data.thumbnail_width/thumbnail_height.
 * Scale defaults to 1.0 (base size of 150px width).
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, '../../data/mattfisher.db');

console.log('Running migration 005: Add scale to collection_positions...');

const db = new Database(DB_PATH);

try {
  db.exec('BEGIN TRANSACTION');

  // Check if column already exists
  const tableInfo = db.pragma('table_info(collection_positions)');
  const hasScale = tableInfo.some(col => col.name === 'scale');

  if (hasScale) {
    console.log('✓ Scale column already exists, skipping migration');
    db.exec('ROLLBACK');
    db.close();
    process.exit(0);
  }

  // Add scale column (defaults to 1.0 = 150px base width)
  console.log('Adding scale column...');
  db.exec(`
    ALTER TABLE collection_positions ADD COLUMN scale REAL DEFAULT 1.0;
  `);

  // Update existing positions to use default scale
  const updateResult = db.prepare(`
    UPDATE collection_positions
    SET scale = 1.0
    WHERE scale IS NULL
  `).run();

  console.log(`✓ Updated ${updateResult.changes} existing positions to scale 1.0`);

  db.exec('COMMIT');
  console.log('✓ Migration 005 completed successfully');

} catch (error) {
  db.exec('ROLLBACK');
  console.error('✗ Migration failed:', error);
  process.exit(1);
} finally {
  db.close();
}
