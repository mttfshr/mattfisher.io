#!/usr/bin/env node

/**
 * Vault to Database Sync
 * 
 * Reads markdown files from vault and syncs them to database.
 * Only syncs files with publish: true in frontmatter.
 * 
 * This makes the database a build artifact containing:
 * - Media items (videos, images, etc.) - permanent, from APIs
 * - Text content (notes, logs, posts) - from vault markdown
 * 
 * The database becomes the unified data layer for:
 * - VitePress data loaders
 * - Collections and tag queries
 * - Search and filtering
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Vault path (iCloud Obsidian)
const VAULT_ROOT = path.join(
  process.env.HOME,
  'Library/Mobile Documents/iCloud~md~obsidian/Documents/Obsidian/mattfisher.io'
);

// Database path
const DB_PATH = path.join(projectRoot, 'data/mattfisher.db');

// Sync mappings: vault folder → item type
const SYNC_MAPPINGS = [
  { folder: 'notes', type: 'note' },
  { folder: 'logs', type: 'log' }
];

/**
 * Parse frontmatter from markdown file
 * Returns { frontmatter, content, publish }
 */
function parseMarkdown(filePath) {
  const fullContent = fs.readFileSync(filePath, 'utf-8');
  
  // Check for frontmatter delimiters
  if (!fullContent.startsWith('---\n')) {
    return { frontmatter: {}, content: fullContent, publish: false };
  }
  
  const endIndex = fullContent.indexOf('\n---\n', 4);
  if (endIndex === -1) {
    return { frontmatter: {}, content: fullContent, publish: false };
  }
  
  const frontmatterText = fullContent.slice(4, endIndex);
  const content = fullContent.slice(endIndex + 5).trim();
  const frontmatter = {};
  
  // Parse YAML frontmatter
  frontmatterText.split('\n').forEach(line => {
    // Handle key: value
    const match = line.match(/^(\w+):\s*(.+)$/);
    if (match) {
      const [, key, value] = match;
      
      // Handle booleans
      if (value === 'true') frontmatter[key] = true;
      else if (value === 'false') frontmatter[key] = false;
      // Handle arrays: [tag1, tag2]
      else if (value.startsWith('[') && value.endsWith(']')) {
        const items = value.slice(1, -1).split(',').map(s => s.trim());
        frontmatter[key] = items;
      }
      else frontmatter[key] = value;
    }
  });
  
  return {
    frontmatter,
    content,
    publish: frontmatter.publish === true
  };
}

/**
 * Create slug from filename
 */
function createSlug(filename) {
  return filename.replace(/\.md$/, '');
}

/**
 * Sync a single file to database
 */
function syncFile(db, filePath, itemType) {
  const { frontmatter, content, publish } = parseMarkdown(filePath);
  
  // Skip if not marked for publishing
  if (!publish) {
    return { synced: false, skipped: true };
  }
  
  const filename = path.basename(filePath);
  const slug = createSlug(filename);
  const title = frontmatter.title || slug;
  
  // Build data JSON based on type
  const data = {
    content,
    tags: frontmatter.tags || []
  };
  
  // Type-specific fields
  if (itemType === 'note') {
    // Notes have created/modified dates
    data.created = frontmatter.created;
    data.modified = frontmatter.modified;
    if (frontmatter.description) data.description = frontmatter.description;
  } else if (itemType === 'log') {
    // Logs just have a date
    data.publish_date = frontmatter.date;
  }
  
  // Check if item exists
  const existing = db.prepare(
    'SELECT id FROM items WHERE slug = ? AND type = ?'
  ).get(slug, itemType);
  
  if (existing) {
    // Update existing
    db.prepare(`
      UPDATE items 
      SET title = ?, 
          data = ?,
          public = 1,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(title, JSON.stringify(data), existing.id);
    
    return { synced: true, updated: true, title };
  } else {
    // Insert new
    const created_at = frontmatter.created || new Date().toISOString().split('T')[0];
    
    db.prepare(`
      INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
      VALUES (?, ?, ?, ?, 1, ?, datetime('now'))
    `).run(itemType, title, slug, JSON.stringify(data), created_at);
    
    return { synced: true, created: true, title };
  }
}

/**
 * Sync directory of markdown files
 */
function syncDirectory(db, vaultDir, itemType) {
  if (!fs.existsSync(vaultDir)) {
    return { synced: 0, skipped: 0, created: 0, updated: 0 };
  }
  
  const files = fs.readdirSync(vaultDir)
    .filter(f => f.endsWith('.md') && !f.startsWith('_')); // Skip templates
  
  let stats = { synced: 0, skipped: 0, created: 0, updated: 0 };
  
  for (const file of files) {
    const filePath = path.join(vaultDir, file);
    const result = syncFile(db, filePath, itemType);
    
    if (result.synced) {
      stats.synced++;
      if (result.created) {
        stats.created++;
        console.log(`  ✓ Created: ${result.title}`);
      } else if (result.updated) {
        stats.updated++;
        console.log(`  ✓ Updated: ${result.title}`);
      }
    } else if (result.skipped) {
      stats.skipped++;
    }
  }
  
  return stats;
}

/**
 * Main sync function
 */
function sync() {
  console.log('\n🔄 Syncing vault to database...\n');
  
  // Check vault exists
  if (!fs.existsSync(VAULT_ROOT)) {
    console.error(`❌ Vault not found at: ${VAULT_ROOT}`);
    process.exit(1);
  }
  
  // Open database
  const db = new Database(DB_PATH);
  
  try {
    let totalStats = { synced: 0, skipped: 0, created: 0, updated: 0 };
    
    // Sync each mapping
    for (const { folder, type } of SYNC_MAPPINGS) {
      const vaultDir = path.join(VAULT_ROOT, folder);
      
      console.log(`📁 ${folder}/ → database (type: ${type})`);
      
      const stats = syncDirectory(db, vaultDir, type);
      
      totalStats.synced += stats.synced;
      totalStats.skipped += stats.skipped;
      totalStats.created += stats.created;
      totalStats.updated += stats.updated;
      
      if (stats.synced === 0 && stats.skipped === 0) {
        console.log(`  → No files found\n`);
      } else if (stats.synced === 0) {
        console.log(`  → ${stats.skipped} skipped (publish: false)\n`);
      } else {
        if (stats.skipped > 0) {
          console.log(`  → ${stats.skipped} skipped (publish: false)\n`);
        } else {
          console.log('');
        }
      }
    }
    
    console.log(`✅ Sync complete!`);
    console.log(`   Created: ${totalStats.created}`);
    console.log(`   Updated: ${totalStats.updated}`);
    console.log(`   Skipped: ${totalStats.skipped}\n`);
    
  } finally {
    db.close();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  sync();
}

export { sync };
