#!/usr/bin/env node

/**
 * Sync content from main Obsidian vault to docs/
 * 
 * Only syncs files with publish: true in frontmatter
 * 
 * Copies:
 * - mattfisher.io/notes/ → docs/notes/ (if publish: true)
 * - mattfisher.io/logs/ → docs/log/ (if publish: true)
 * 
 * Does NOT copy:
 * - mattfisher.io/planning/ (stays private)
 * - Files with publish: false or no frontmatter
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Vault path (iCloud Obsidian)
const VAULT_ROOT = path.join(
  process.env.HOME,
  'Library/Mobile Documents/iCloud~md~obsidian/Documents/Obsidian/mattfisher.io'
);

// Docs path (git repo)
const DOCS_ROOT = path.join(projectRoot, 'docs');

// Sync mappings: vault folder → docs folder
const SYNC_MAPPINGS = [
  { source: 'notes', dest: 'notes' },
  { source: 'logs', dest: 'log' }
];

/**
 * Parse frontmatter from markdown file
 * Returns { publish: boolean, frontmatter: object }
 */
function parseFrontmatter(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Check for frontmatter delimiters
  if (!content.startsWith('---\n')) {
    return { publish: false, frontmatter: null };
  }
  
  const endIndex = content.indexOf('\n---\n', 4);
  if (endIndex === -1) {
    return { publish: false, frontmatter: null };
  }
  
  const frontmatterText = content.slice(4, endIndex);
  const frontmatter = {};
  
  // Simple YAML parsing (just key: value pairs)
  frontmatterText.split('\n').forEach(line => {
    const match = line.match(/^(\w+):\s*(.+)$/);
    if (match) {
      const [, key, value] = match;
      // Handle booleans
      if (value === 'true') frontmatter[key] = true;
      else if (value === 'false') frontmatter[key] = false;
      else frontmatter[key] = value;
    }
  });
  
  return {
    publish: frontmatter.publish === true,
    frontmatter
  };
}

/**
 * Copy file if source is newer than destination
 * Only copies if publish: true in frontmatter
 */
function syncFile(sourcePath, destPath) {
  // Check frontmatter
  const { publish } = parseFrontmatter(sourcePath);
  
  if (!publish) {
    // Skip files without publish: true
    return false;
  }
  
  const sourceStats = fs.statSync(sourcePath);
  
  // If dest doesn't exist, copy
  if (!fs.existsSync(destPath)) {
    fs.copyFileSync(sourcePath, destPath);
    console.log(`  ✓ Copied: ${path.basename(sourcePath)}`);
    return true;
  }
  
  // If source is newer, copy
  const destStats = fs.statSync(destPath);
  if (sourceStats.mtime > destStats.mtime) {
    fs.copyFileSync(sourcePath, destPath);
    console.log(`  ✓ Updated: ${path.basename(sourcePath)}`);
    return true;
  }
  
  return false;
}

/**
 * Recursively sync directory
 */
function syncDirectory(sourceDir, destDir) {
  // Ensure destination exists
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  let syncedCount = 0;
  let skippedCount = 0;
  
  for (const entry of entries) {
    // Skip hidden files and system files
    if (entry.name.startsWith('.')) continue;
    
    const sourcePath = path.join(sourceDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    
    if (entry.isDirectory()) {
      const result = syncDirectory(sourcePath, destPath);
      syncedCount += result.synced;
      skippedCount += result.skipped;
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const synced = syncFile(sourcePath, destPath);
      if (synced) {
        syncedCount++;
      } else {
        // Check if it was skipped due to publish: false
        const { publish } = parseFrontmatter(sourcePath);
        if (!publish) {
          skippedCount++;
        }
      }
    }
  }
  
  return { synced: syncedCount, skipped: skippedCount };
}

/**
 * Main sync function
 */
function sync() {
  console.log('\n🔄 Syncing vault to docs...\n');
  
  // Check vault exists
  if (!fs.existsSync(VAULT_ROOT)) {
    console.error(`❌ Vault not found at: ${VAULT_ROOT}`);
    process.exit(1);
  }
  
  let totalSynced = 0;
  let totalSkipped = 0;
  
  // Sync each mapping
  for (const { source, dest } of SYNC_MAPPINGS) {
    const sourceDir = path.join(VAULT_ROOT, source);
    const destDir = path.join(DOCS_ROOT, dest);
    
    console.log(`📁 ${source}/ → ${dest}/`);
    
    if (!fs.existsSync(sourceDir)) {
      console.log(`  ⚠️  Source directory doesn't exist yet\n`);
      continue;
    }
    
    const { synced, skipped } = syncDirectory(sourceDir, destDir);
    totalSynced += synced;
    totalSkipped += skipped;
    
    if (synced === 0 && skipped === 0) {
      console.log(`  → No files found\n`);
    } else if (synced === 0) {
      console.log(`  → No changes (${skipped} skipped: publish: false)\n`);
    } else {
      if (skipped > 0) {
        console.log(`  → ${skipped} skipped (publish: false)\n`);
      } else {
        console.log('');
      }
    }
  }
  
  console.log(`✅ Sync complete! ${totalSynced} published, ${totalSkipped} skipped\n`);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  sync();
}

export { sync };
